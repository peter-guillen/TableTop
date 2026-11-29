import { Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "../../auth/ProtectedRoute";
import { ProfessionList } from "../components/ProfessionList";
import { ProfessionDetails } from "../pages/ProfessionDetails";
import { ProfessionForm } from "./ProfessionForm";

export const ProfessionPage = () => {
  return (
    <>
      <Routes>
        <Route path="/" element={<ProfessionList />} />
        <Route path=":id" element={<ProfessionDetails />} />
        <Route
          path="create"
          element={
            <ProtectedRoute permission="content:edit">
              <ProfessionForm />
            </ProtectedRoute>
          }
        />
        <Route
          path=":id/edit"
          element={
            <ProtectedRoute permission="content:edit">
              <ProfessionForm />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};
