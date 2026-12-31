import { createRoot } from "react-dom/client"
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import { StudyProvider } from "./storage"
import { Shell } from "./Shell"
import { Dashboard, Topic, Bookmarks } from "./Dashboard"
import { Lesson } from "./Lesson"
import { CheatSheets } from "./CheatSheets"
import "@fontsource-variable/inter"
import "@fontsource-variable/jetbrains-mono"
import "./styles.css"
import "./learning.css"
import "./library.css"
import "./sheets.css"

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <StudyProvider>
      <Shell>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/cheat-sheets/:sheet?" element={<CheatSheets />} />
          <Route path="/topics/:id" element={<Topic />} />
          <Route path="/learn/:lessonId/:section" element={<Lesson />} />
          <Route path="/bookmarks" element={<Bookmarks />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Shell>
    </StudyProvider>
  </BrowserRouter>,
)
