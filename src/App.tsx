import { BrowserRouter, Routes, Route } from "react-router-dom";
import { FileExplorer } from "./pages/FileExplorer";
import { SharedPage } from "./pages/SharedPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<FileExplorer />} />
        <Route path="/shared/:id" element={<SharedPage />} />
      </Routes>
    </BrowserRouter>
  );
}
