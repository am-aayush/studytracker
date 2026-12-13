import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { Chapter, SubjectName, SubjectWithChapters } from "@/types";
import { curriculumService } from "@/services/curriculumService";
import { SubjectTabs } from "@/features/curriculum/SubjectTabs";
import { ChapterCard } from "@/features/curriculum/ChapterCard";
import { ChapterModal } from "@/features/curriculum/ChapterModal";
import { CardsGridSkeleton, EmptyState, ErrorState } from "@/components/ui/PageStatus";

export function ChaptersPage() {
  const [subjects, setSubjects] = useState<SubjectWithChapters[]>([]);
  const [selectedSubject, setSelectedSubject] = useState<SubjectName>("Physics");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyChapterId, setBusyChapterId] = useState<string | null>(null);
  const [editing, setEditing] = useState<Chapter | null>(null);
  const [mode, setMode] = useState<"start" | "close" | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await curriculumService.getCurriculum();
      setSubjects(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load chapters");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const replaceChapter = (updated: Chapter) => {
    setSubjects((prev) =>
      prev.map((sub) =>
        sub.id === updated.subjectId
          ? {
              ...sub,
              chapters: sub.chapters.map((c) => (c.id === updated.id ? updated : c)),
            }
          : sub,
      ),
    );
  };

  const activeSubject = subjects.find((s) => s.name === selectedSubject);
  const chapters = activeSubject?.chapters ?? [];

  const handleIncrement = async (chapter: Chapter) => {
    if (busyChapterId) return;
    setBusyChapterId(chapter.id);
    try {
      const updated = await curriculumService.updateChapterProgress(chapter.id, {
        completedLectures: chapter.completedLectures + 1,
      });
      replaceChapter(updated);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update progress");
    } finally {
      setBusyChapterId(null);
    }
  };

  const handleReopen = async (chapter: Chapter) => {
    if (busyChapterId) return;
    setBusyChapterId(chapter.id);
    try {
      const updated = await curriculumService.reopenChapter(chapter.id);
      replaceChapter(updated);
      toast.success(`Reopened ${chapter.title}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reopen chapter");
    } finally {
      setBusyChapterId(null);
    }
  };

  const handleModalSave = async (count: number) => {
    if (!editing || !mode) return;
    try {
      if (mode === "start") {
        const updated = await curriculumService.startChapter(editing.id, count);
        replaceChapter(updated);
        toast.success(`Started ${editing.title}`);
      } else {
        const updated = await curriculumService.closeChapter(editing.id, count);
        replaceChapter(updated);
        toast.success(`Closed ${editing.title}`);
      }
      setEditing(null);
      setMode(null);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save chapter");
    }
  };

  if (loading && subjects.length === 0) {
    return <CardsGridSkeleton count={6} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void loadData()} />;
  }

  return (
    <div className="space-y-6">
      <SubjectTabs
        subjects={subjects.map((s) => s.name)}
        selected={selectedSubject}
        onSelect={setSelectedSubject}
      />

      {chapters.length === 0 ? (
        <EmptyState
          title="No chapters seeded yet"
          description="Ask the Admin to seed or add chapters for this subject."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {chapters.map((chapter) => (
            <ChapterCard
              key={chapter.id}
              chapter={chapter}
              isUpdating={busyChapterId === chapter.id}
              onStart={(c) => {
                setEditing(c);
                setMode("start");
              }}
              onIncrement={(c) => void handleIncrement(c)}
              onClose={(c) => {
                setEditing(c);
                setMode("close");
              }}
              onReopen={(c) => void handleReopen(c)}
            />
          ))}
        </div>
      )}

      {editing && mode && (
        <ChapterModal
          chapter={editing}
          mode={mode}
          onClose={() => {
            setEditing(null);
            setMode(null);
          }}
          onSave={handleModalSave}
        />
      )}
    </div>
  );
}
