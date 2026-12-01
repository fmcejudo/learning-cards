import { Route, Routes } from "react-router";
import { AppLayout } from "./components/AppLayout";
import { HomePage } from "./components/home/HomePage";
import { PlaceholderPage } from "./components/PlaceholderPage";
import { httpQuestionsRepository } from "./components/study/questions/infrastructure/HttpQuestionsRepository";
import { Questions } from "./components/study/questions/presentation/Questions";
import { yamlSubjectRepository } from "./components/study/subject/infrastructure/YamlSubjectRepository";
import { StudyPage } from "./components/study/subject/presentation/StudyPage";
import { TopicsPage } from "./components/topics/TopicsPage";

export function App() {
  return (
    <Routes>
      <Route
        path="study/:topicId"
        element={
          <Questions
            subjects={yamlSubjectRepository}
            questions={httpQuestionsRepository}
          />
        }
      />
      <Route element={<AppLayout />}>
        <Route index element={<HomePage />} />
        <Route
          path="study"
          element={<StudyPage subjects={yamlSubjectRepository} />}
        />
        <Route path="topics" element={<TopicsPage />} />
        <Route
          path="statistics"
          element={<PlaceholderPage title="Statistics" />}
        />
        <Route
          path="*"
          element={
            <PlaceholderPage
              title="Page not found"
              message="This page doesn’t exist. Use the navigation to find your way back."
            />
          }
        />
      </Route>
    </Routes>
  );
}
