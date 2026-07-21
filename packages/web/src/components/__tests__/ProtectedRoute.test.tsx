import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "../ProtectedRoute";
import { useAuthStore } from "../../stores/auth.store";

function renderProtected() {
  return render(
    <MemoryRouter initialEntries={["/dashboard"]}>
      <Routes>
        <Route path="/login" element={<div>Login page</div>} />
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<div>Dashboard page</div>} />
        </Route>
      </Routes>
    </MemoryRouter>,
  );
}

describe("ProtectedRoute", () => {
  it("redirects to /login when unauthenticated", () => {
    useAuthStore.setState({ isAuthenticated: false });
    renderProtected();
    expect(screen.getByText("Login page")).toBeTruthy();
  });

  it("renders the protected content when authenticated", () => {
    useAuthStore.setState({ isAuthenticated: true });
    renderProtected();
    expect(screen.getByText("Dashboard page")).toBeTruthy();
  });
});
