import { getCoursesPublic } from "@/actions/get-public-courses";

export default async function sitemap() {
  const baseUrl = "https://www.scoolgui.com/";

  const response = await getCoursesPublic();

  const courseLinks = response?.map((course) => {
    return {
      url: `${baseUrl}/scoolgui/courses/${course.id}`,
      lastModified: course.updatedAt ?? course.createAt,
    };
  });

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
    },
    ...courseLinks,
  ];
}
