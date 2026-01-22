import { BrowserRouter, Routes, Route } from "react-router-dom";
import StaffPage from "./pages/StaffPage";
import "./App.css";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<StaffPage />} />
          <Route path="/staff/*" element={<StaffPage />} />
          <Route path="/*" element={<StaffPage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
