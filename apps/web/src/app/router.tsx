import { createBrowserRouter, Navigate } from "react-router-dom";

import { StudentAuthProvider } from "../features/student/StudentAuthProvider";
import { RequireAuth } from "../features/auth/RequireAuth";
import { AppLayout } from "../layouts/AppLayout";
import { StudentPortalLayout } from "../layouts/StudentPortalLayout";
import {
  AccountHomePage,
  SuperAdminHomePage,
  TrainerWorkspacePage
} from "../pages/AccountHomePage";
import { ChangePasswordPage } from "../pages/ChangePasswordPage";
import { LoginPage } from "../pages/LoginPage";
import { OrganizationSettingsPage } from "../pages/OrganizationSettingsPage";
import { BranchesPage } from "../pages/operations/BranchesPage";
import { AttendancePage } from "../pages/operations/AttendancePage";
import { BusinessSettingsPage } from "../pages/operations/BusinessSettingsPage";
import { CalendarPage } from "../pages/operations/CalendarPage";
import { MembershipsPage } from "../pages/operations/MembershipsPage";
import { NotificationsPage } from "../pages/operations/NotificationsPage";
import { PlansPage } from "../pages/operations/PlansPage";
import { ReportsPage } from "../pages/operations/ReportsPage";
import { StudentsPage } from "../pages/operations/StudentsPage";
import { TrainersPage } from "../pages/operations/TrainersPage";
import { OrganizationDetailPage } from "../pages/organizations/OrganizationDetailPage";
import { OrganizationFormPage } from "../pages/organizations/OrganizationFormPage";
import { OrganizationsListPage } from "../pages/organizations/OrganizationsListPage";
import { ProfilePage } from "../pages/ProfilePage";
import { RecoverPasswordPage } from "../pages/RecoverPasswordPage";
import { RegisterGymPage } from "../pages/RegisterGymPage";
import { RoleFormPage } from "../pages/roles/RoleFormPage";
import { RolePermissionsPage } from "../pages/roles/RolePermissionsPage";
import { RolesListPage } from "../pages/roles/RolesListPage";
import { UserFormPage } from "../pages/users/UserFormPage";
import { UsersListPage } from "../pages/users/UsersListPage";
import { ExerciseLibraryPage } from "../pages/training/ExerciseLibraryPage";
import { GoalsAndCommentsPage } from "../pages/training/GoalsAndCommentsPage";
import { RoutineAssignmentsPage } from "../pages/training/RoutineAssignmentsPage";
import { RoutineBuilderPage } from "../pages/training/RoutineBuilderPage";
import { StudentPwaPage } from "../pages/training/StudentPwaPage";
import { StudentRequireAuth } from "../pages/training/StudentRequireAuth";
import { TodayRoutinePage } from "../pages/training/TodayRoutinePage";
import { TrainerPanelPage } from "../pages/training/TrainerPanelPage";
import { TrainingProgressPage } from "../pages/training/TrainingProgressPage";
import { WorkoutLogPage } from "../pages/training/WorkoutLogPage";
import {
  AdvancedSimplePage,
  AgendaPage,
  AssessmentsPage,
  BookingsPage,
  FilesPage,
  NutritionPage
} from "../pages/advanced/AdvancedPages";
import {
  CommercialSitePage,
  HelpCenterPage,
  OnboardingPage,
  ReleaseReadinessPage,
  SubscriptionsPage
} from "../pages/launch/LaunchPages";

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  { path: "/recover-password", element: <RecoverPasswordPage /> },
  { path: "/register-gym", element: <RegisterGymPage /> },
  {
    path: "/student",
    element: (
      <StudentAuthProvider>
        <StudentPortalLayout />
      </StudentAuthProvider>
    ),
    children: [
      { path: "login", element: <Navigate replace to="/login" /> },
      {
        index: true,
        element: (
          <StudentRequireAuth>
            <StudentPwaPage />
          </StudentRequireAuth>
        )
      },
      {
        path: "today",
        element: (
          <StudentRequireAuth>
            <TodayRoutinePage />
          </StudentRequireAuth>
        )
      },
      {
        path: "history",
        element: (
          <StudentRequireAuth>
            <WorkoutLogPage />
          </StudentRequireAuth>
        )
      },
      {
        path: "progress",
        element: (
          <StudentRequireAuth>
            <TrainingProgressPage />
          </StudentRequireAuth>
        )
      },
      {
        path: "goals",
        element: (
          <StudentRequireAuth>
            <GoalsAndCommentsPage />
          </StudentRequireAuth>
        )
      }
    ]
  },
  { path: "/training-history", element: <Navigate replace to="/student/history" /> },
  { path: "/training-progress", element: <Navigate replace to="/student/progress" /> },
  { path: "/training-goals", element: <Navigate replace to="/student/goals" /> },
  {
    path: "/",
    element: (
      <RequireAuth>
        <AppLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <AccountHomePage /> },
      { path: "superadmin", element: <SuperAdminHomePage /> },
      { path: "trainer", element: <TrainerWorkspacePage /> },
      { path: "site", element: <CommercialSitePage /> },
      { path: "change-password", element: <ChangePasswordPage /> },
      { path: "organizations", element: <OrganizationsListPage /> },
      { path: "organizations/new", element: <OrganizationFormPage /> },
      { path: "organizations/:id", element: <OrganizationDetailPage /> },
      { path: "organizations/:id/edit", element: <OrganizationFormPage /> },
      { path: "organizations/settings", element: <OrganizationSettingsPage /> },
      { path: "students", element: <StudentsPage /> },
      { path: "users", element: <UsersListPage /> },
      { path: "users/new", element: <UserFormPage /> },
      { path: "users/:id/edit", element: <UserFormPage /> },
      { path: "roles", element: <RolesListPage /> },
      { path: "roles/new", element: <RoleFormPage /> },
      { path: "roles/:id/edit", element: <RoleFormPage /> },
      { path: "roles/:id/permissions", element: <RolePermissionsPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "trainers", element: <TrainersPage /> },
      { path: "plans", element: <PlansPage /> },
      { path: "memberships", element: <MembershipsPage /> },
      { path: "attendance", element: <AttendancePage /> },
      { path: "branches", element: <BranchesPage /> },
      { path: "calendar", element: <CalendarPage /> },
      { path: "notifications", element: <NotificationsPage /> },
      { path: "business-settings", element: <BusinessSettingsPage /> },
      { path: "reports", element: <ReportsPage /> },
      { path: "exercises", element: <ExerciseLibraryPage /> },
      { path: "routines", element: <RoutineBuilderPage /> },
      { path: "routine-assignments", element: <RoutineAssignmentsPage /> },
      { path: "trainer-panel", element: <TrainerPanelPage /> },
      { path: "agenda", element: <AgendaPage /> },
      { path: "bookings", element: <BookingsPage /> },
      { path: "assessments", element: <AssessmentsPage /> },
      { path: "nutrition", element: <NutritionPage /> },
      { path: "files", element: <FilesPage /> },
      {
        path: "notification-center",
        element: (
          <AdvancedSimplePage
            title="Centro de notificaciones"
            endpoint="/advanced/notification-preferences"
            fields={["channel", "enabled", "settings"]}
          />
        )
      },
      {
        path: "advanced-reports",
        element: (
          <AdvancedSimplePage title="Reportes avanzados" endpoint="/advanced/reports" fields={[]} />
        )
      },
      {
        path: "ai-assistant",
        element: (
          <AdvancedSimplePage
            title="Asistente IA"
            endpoint="/advanced/ai"
            fields={["studentId", "trainerId", "task", "prompt"]}
          />
        )
      },
      {
        path: "automations",
        element: (
          <AdvancedSimplePage
            title="Automatizaciones"
            endpoint="/advanced/automations"
            fields={["name", "trigger", "action"]}
          />
        )
      },
      {
        path: "integrations",
        element: (
          <AdvancedSimplePage
            title="API publica e integraciones"
            endpoint="/advanced/api-keys"
            fields={["name", "permissions"]}
          />
        )
      },
      {
        path: "saas-admin",
        element: (
          <AdvancedSimplePage
            title="Administracion SaaS"
            endpoint="/advanced/saas/subscriptions"
            fields={["planName", "status", "paymentStatus", "supportNotes"]}
          />
        )
      },
      {
        path: "operation",
        element: (
          <AdvancedSimplePage
            title="Observabilidad y operacion"
            endpoint="/advanced/operation/events"
            fields={["level", "source", "message", "metadata"]}
          />
        )
      },
      { path: "subscriptions", element: <SubscriptionsPage /> },
      { path: "onboarding", element: <OnboardingPage /> },
      { path: "help-center", element: <HelpCenterPage /> },
      { path: "release", element: <ReleaseReadinessPage /> }
    ]
  }
]);
