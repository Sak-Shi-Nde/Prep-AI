import { createBrowserRouter, Navigate } from "react-router";
import Login from "./features/auth/pages/Login";
import Register from "./features/auth/pages/Register";
import Protected from "./features/auth/components/Protected";
import { AppLayout } from "./components/layout/AppLayout";
import { LandingPage } from "./features/landing/LandingPage";
import { Dashboard } from "./features/dashboard/Dashboard";
import { ResumeAnalyzer } from "./features/resume/ResumeAnalyzer";
import { JobMatchAnalyzer } from "./features/jobMatch/JobMatchAnalyzer";
import { InterviewPrep } from "./features/interview/InterviewPrep";
import { InterviewDetails } from "./features/interview/InterviewDetails";
import { MockInterview } from "./features/mock/MockInterview";
import { MockSession } from "./features/mock/MockSession";
import { RoadmapView } from "./features/roadmap/RoadmapView";
import { HistoryView } from "./features/history/HistoryView";
import { ProfileView } from "./features/profile/ProfileView";

export const router = createBrowserRouter([
    // Public routes
    {
        path: "/",
        element: <LandingPage />
    },
    {
        path: "/login",
        element: <Login />
    },
    {
        path: "/register",
        element: <Register />
    },

    // Protected App layout routes
    {
        path: "/",
        element: (
            <Protected>
                <AppLayout />
            </Protected>
        ),
        children: [
            {
                path: "dashboard",
                element: <Dashboard />
            },
            {
                path: "resume-analyzer",
                element: <ResumeAnalyzer />
            },
            {
                path: "job-matcher",
                element: <JobMatchAnalyzer />
            },
            {
                path: "interview-prep",
                element: <InterviewPrep />
            },
            {
                path: "interview/:interviewId",
                element: <InterviewDetails />
            },
            {
                path: "mock-interview",
                element: <MockInterview />
            },
            {
                path: "mock-interview/:sessionId",
                element: <MockSession />
            },
            {
                path: "roadmap",
                element: <RoadmapView />
            },
            {
                path: "history",
                element: <HistoryView />
            },
            {
                path: "profile",
                element: <ProfileView />
            }
        ]
    },

    // Catch-all
    {
        path: "*",
        element: <Navigate to="/" replace />
    }
]);
