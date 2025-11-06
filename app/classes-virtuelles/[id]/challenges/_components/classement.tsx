import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Crown, Sparkles } from "lucide-react";

interface StudentStat {
  id: string;
  name: string;
  score: number;
  progress: number;
}

interface ClassementProps {
  rankings: StudentStat[];
}

export default function Classement({ rankings }: ClassementProps) {
  return (
    <Card className="shadow-lg border bg-background">
      <CardHeader className="bg-muted/60 dark:bg-muted/30 rounded-t-xl pb-4">
        <div className="flex items-center gap-3">
          <Crown className="h-6 w-6 text-yellow-400 dark:text-yellow-300" aria-hidden />
          <CardTitle className="text-lg flex items-center gap-2 text-primary">
            Classement
            <Sparkles className="h-5 w-5 text-primary/70 animate-bounce" aria-hidden />
          </CardTitle>
        </div>
        <CardDescription className="text-muted-foreground">
          Top 5 des étudiant·e·s les plus brillants
        </CardDescription>
      </CardHeader>
      <CardContent className="rounded-b-xl">
        <ScrollArea className="pr-0" aria-label="Liste du classement">
          <div className="space-y-2 py-2" role="list">
            {rankings.map((student, index) => (
              <div
                key={student.id}
                role="listitem"
                className={`py-2 px-3 rounded-md border flex items-center gap-3 transition-all duration-200
                  ${
                    index === 0
                      ? "bg-primary/10 border-primary/30 dark:bg-primary/20 scale-[1.02] ring-2 ring-yellow-400 dark:ring-yellow-300"
                      : "bg-muted/40 border-border"
                  }
                `}
              >
                <div
                  aria-hidden
                  className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-base
                  ${index === 0
                    ? "bg-yellow-300 text-yellow-900 shadow"
                    : "bg-muted text-primary dark:bg-muted-foreground/10"
                  }
                `}
                >
                  {index === 0 ? "🥇" : index === 1 ? "🥈" : index === 2 ? "🥉" : index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium truncate">{student.name}</span>
                    {index === 0 && (
                      <span className="ml-1 px-2 py-0.5 rounded-full bg-yellow-500 text-xs font-bold animate-pulse">
                        Champion
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-xs text-primary font-semibold" aria-hidden>
                      {student.score * 3} pts
                    </span>
                    <span className="sr-only">points</span>
                    <span className="text-xs text-muted-foreground">|</span>
                    <span className="text-xs text-green-700 dark:text-green-400">{student.progress}%</span>
                  </div>
                  <Progress
                    value={student.progress}
                    className="h-1 mt-1 bg-muted"
                    aria-label={`Progression de ${student.name}`}
                  />
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}