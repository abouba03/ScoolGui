"use client";

import { useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";

interface ClientEnrollProps {
  courseId: string;
}

const ClientEnroll = ({ courseId }: ClientEnrollProps) => {
  useEffect(() => {
    const enroll = async () => {
      try {
        await axios.post(`/api/courses/${courseId}/free-enroll`);
        toast.success("Inscription automatique réussie !");
      } catch (error) {
        toast.error("Erreur lors de l'inscription automatique.");
        console.error("Erreur inscription gratuite :", error);
      }
    };

    enroll();
  }, [courseId]);

  return null;
};

export default ClientEnroll;
