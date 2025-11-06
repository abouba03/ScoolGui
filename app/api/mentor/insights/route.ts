import { NextResponse } from 'next/server'
import prisma from '../../../../lib/prisma'

// GET /api/mentor/insights?clerkId=...&classroomId=...
export async function GET(req: Request) {
  try {
    const url = new URL(req.url)
    const clerkId = url.searchParams.get('clerkId')
    const classroomId = url.searchParams.get('classroomId')
    if (!clerkId || !classroomId) {
      return NextResponse.json({ error: 'Missing clerkId or classroomId' }, { status: 400 })
    }

    // Resolve the intended user id (some tables use User.clerkId, others the internal User.id)
    // The query param may be either a Clerk id (stored in User.clerkId) or already the internal User.id.
    const userByClerk = await prisma.user.findUnique({ where: { clerkId } })
    let targetUserId: string | null = userByClerk?.id ?? null
    if (!targetUserId) {
      // Maybe the caller already supplied an internal user id
      const userById = await prisma.user.findUnique({ where: { id: clerkId } })
      if (userById) targetUserId = userById.id
    }

    // Compute completionPercent: completed chapters / total chapters for the classroom
    let completionPercent = 0

    // Gather all virtual courses and their chapters for this classroom
    // We will compute progress by reading CourseProgress.progress (JSON map) for each course.
    const virtualCourses = await prisma.virtualCourse.findMany({
      where: { classroomId },
      select: { id: true, chapters: { select: { id: true } } },
    })

    // Sum total chapters and completed chapters using CourseProgress.progress
    let totalChapters = 0
    let completedChapters = 0

    for (const vc of virtualCourses) {
      const courseChapterIds = vc.chapters.map((c) => c.id)
      totalChapters += courseChapterIds.length

      if (targetUserId && courseChapterIds.length > 0) {
        // CourseProgress uses userId (internal User.id) and stores a JSON mapping { [chapterId]: true }
        const courseProgress = await prisma.courseProgress.findUnique({
          where: { userId_courseId: { userId: targetUserId, courseId: vc.id } },
        })

        if (courseProgress && typeof courseProgress.progress === 'object' && courseProgress.progress !== null) {
          const progressMap = courseProgress.progress as Record<string, boolean | undefined>
          for (const chapId of courseChapterIds) {
            if (progressMap[chapId]) completedChapters += 1
          }
        }
      }
    }

    if (totalChapters > 0) {
      // If we have chapter counts, compute percent from CourseProgress when possible.
      if (totalChapters > 0 && (completedChapters >= 0)) {
        completionPercent = Math.round((completedChapters / totalChapters) * 100)
      }
    } else {
      // No chapters for this classroom: fallback to stored enrollment completionPercent
      const enrollment = await prisma.virtualClassroomEnrollment.findFirst({
        where: { studentId: targetUserId ?? undefined, classroomId },
        select: { completionPercent: true },
      })
      completionPercent = enrollment?.completionPercent ?? 0
    }

    return NextResponse.json({ completionPercent, meta: { generatedAt: new Date().toISOString() } }, { status: 200 })
  } catch (err) {
    console.error('mentor/insights error', err)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
