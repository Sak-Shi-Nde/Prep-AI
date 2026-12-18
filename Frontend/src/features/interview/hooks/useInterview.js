import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf } from "../services/interview.api";
import { useContext, useEffect } from "react";
import { InterviewContext } from "../interview.context";
import { useParams } from "react-router";

export const useInterview = () => {
    const context = useContext(InterviewContext);
    const { interviewId } = useParams();

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider");
    }

    const {
        loading,
        setLoading,
        downloadingPdf,
        setDownloadingPdf,
        report,
        setReport,
        reports,
        setReports
    } = context;

    const generateReport = async ({ jobDescription, selfDescription, resumeFile }) => {
        setLoading(true);
        let response = null;
        try {
            response = await generateInterviewReport({ jobDescription, selfDescription, resumeFile });
            if (response && response.interviewReport) {
                setReport(response.interviewReport);
                // Also prepend to reports list
                setReports(prev => [response.interviewReport, ...prev]);
            }
        } catch (error) {
            console.error("Error generating report:", error);
            throw error;
        } finally {
            setLoading(false);
        }

        return response?.interviewReport || null;
    };

    const getReportById = async (id) => {
        setLoading(true);
        let response = null;
        try {
            response = await getInterviewReportById(id);
            if (response && response.interviewReport) {
                setReport(response.interviewReport);
            }
        } catch (error) {
            console.error("Error fetching report by ID:", error);
        } finally {
            setLoading(false);
        }
        return response?.interviewReport || null;
    };

    const getReports = async () => {
        setLoading(true);
        let response = null;
        try {
            response = await getAllInterviewReports();
            if (response && response.interviewReports) {
                setReports(response.interviewReports);
            }
        } catch (error) {
            console.error("Error fetching interview reports:", error);
        } finally {
            setLoading(false);
        }

        return response?.interviewReports || [];
    };

    const getResumePdf = async (interviewReportId) => {
        setDownloadingPdf(true);
        try {
            const blobData = await generateResumePdf({ interviewReportId });
            const url = window.URL.createObjectURL(new Blob([blobData], { type: "application/pdf" }));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", `resume_${interviewReportId}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error("Error downloading resume PDF:", error);
            throw error;
        } finally {
            setDownloadingPdf(false);
        }
    };

    useEffect(() => {
        if (interviewId) {
            getReportById(interviewId);
        } else {
            getReports();
        }
    }, [interviewId]);

    return {
        loading,
        downloadingPdf,
        report,
        reports,
        generateReport,
        getReportById,
        getReports,
        getResumePdf
    };
};
