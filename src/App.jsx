import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Admin from "./pages/Admin";
import King from "./pages/King";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/live" element={<Home />} />
        <Route path="/i/:name" element={<Home />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/king" element={<King />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;