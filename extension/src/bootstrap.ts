import { ApplicationService } from "./application/services/application.service";
import { ResumeService } from "./application/services/resume.service";
import { VocabularyService } from "./application/services/vocabulary.service";
import { openDatabase } from "./storage/db";
import { ApplicationRepository } from "./storage/repositories/application.repository";
import { ResumeRepository } from "./storage/repositories/resume.repository";
import { SettingsRepository } from "./storage/repositories/settings.repository";

export async function createTrackerServices(): Promise<{
  applications: ApplicationService;
  vocabulary: VocabularyService;
  resumes: ResumeService;
}> {
  const db = await openDatabase();
  const resumeRepository = new ResumeRepository(db);
  return {
    applications: new ApplicationService(
      new ApplicationRepository(db),
      resumeRepository,
    ),
    vocabulary: new VocabularyService(new SettingsRepository(db)),
    resumes: new ResumeService(resumeRepository),
  };
}
