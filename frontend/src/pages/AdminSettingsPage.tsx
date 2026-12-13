import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { SubjectName, SubjectWithChapters } from "@/types";
import { authService } from "@/services/authService";
import { curriculumService } from "@/services/curriculumService";
import { PinSettingsCard } from "@/features/admin/PinSettingsCard";
import { ChapterAdminCard } from "@/features/admin/ChapterAdminCard";
import { ErrorState, ListSkeleton } from "@/components/ui/PageStatus";

export function AdminSettingsPage() {
  const [subjects, setSubjects] = useState<SubjectWithChapters[]>([]);
  const [studentName, setStudentName] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [curriculum, profile] = await Promise.all([
        curriculumService.getCurriculum(),
        authService.getStudentProfile(),
      ]);
      setSubjects(curriculum);
      setStudentName(profile.name);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load curriculum");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleUpdateName = async (name: string) => {
    try {
      const updated = await authService.updateStudentProfile(name);
      setStudentName(updated.name);
      toast.success("Student name updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update name");
    }
  };

  const handleUpdatePin = async (pin: string) => {
    try {
      await authService.updateStudentPin(pin);
      toast.success("Student PIN updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update PIN");
    }
  };

  const handleAddChapter = async (subjectName: SubjectName, title: string) => {
    try {
      await curriculumService.addChapter(subjectName, title);
      await loadData();
      toast.success("Chapter added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add chapter");
    }
  };

  if (loading && subjects.length === 0) {
    return <ListSkeleton rows={4} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={() => void loadData()} />;
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[.75fr_1.25fr]">
      <PinSettingsCard
        initialStudentName={studentName}
        onUpdateName={handleUpdateName}
        onUpdatePin={handleUpdatePin}
      />
      <ChapterAdminCard subjects={subjects} onAddChapter={handleAddChapter} />
    </div>
  );
}
