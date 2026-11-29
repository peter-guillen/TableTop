import { Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "../../auth/ProtectedRoute";
import { CharacterList } from "../components/CharacterList.tsx";
import { CharacterDetails } from "../components/CharacterDetails.tsx";
import { CharacterForm } from "./CharacterForm.tsx";

export const CharacterPage = () => {
  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute permission="characters:play">
              <CharacterList />
            </ProtectedRoute>
          }
        />
        <Route
          path=":id"
          element={
            <ProtectedRoute permission="characters:play">
              <CharacterDetails />
            </ProtectedRoute>
          }
        />
        <Route
          path="create"
          element={
            <ProtectedRoute permission="characters:play">
              <CharacterForm />
            </ProtectedRoute>
          }
        />
        <Route
          path=":id/edit"
          element={
            <ProtectedRoute permission="characters:play">
              <CharacterForm />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
};
