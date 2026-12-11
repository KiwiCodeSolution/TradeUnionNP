"use client";

import Title from "@/components/Title";
import Loader from "@/components/UI/loader/Loader";
import { confirmSubscription } from "@/services/subscriptionService";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import toast from "react-hot-toast";

const SubscriptionPageComponent = ({ text }) => {
  const [status, setStatus] = useState(null); // "success" | "exists" | "error" | null
  const [isLoading, setIsLoading] = useState(true);

  const searchParams = useSearchParams();
  const email = searchParams.get("email");
  const token = searchParams.get("token");

  const didRun = useRef(false);

  useEffect(() => {
    if (didRun.current) return;
    didRun.current = true;

    const confirm = async () => {
      if (!email || !token) {
        setStatus("error");
        setIsLoading(false);
        return;
      }

      try {
        await confirmSubscription({ email, token });
        setStatus("success");
        toast.success(text.confirmationSuccess);
      } catch (error) {
        if (error.message === "Internal server error") {
          setStatus("exists");
          toast.error(text.confirmationExists);
        } else {
          setStatus("error");
          toast.error(error.message || text.confirmationError);
        }
      } finally {
        setIsLoading(false);
      }
    };

    confirm();
  }, [email, token]);

  // --- ПРАВИЛЬНО: нічого не показувати, поки статус = null або isLoading ---
  if (isLoading || status === null) {
    return <Loader />;
  }

  // --- Після завантаження показуємо результат ---
  const renderText = () => {
    switch (status) {
      case "success":
        return (
          <>
            {text.successText[0]}
            <span className="text-red italic"> {email} </span>
            {text.successText[1]}
          </>
        );
      case "exists":
        return (
          <>
            {text.existsText[0]}
            <span className="text-red italic"> {email} </span>
            {text.existsText[1]}
          </>
        );
      case "error":
        return (
          <>
            {text.errorText[0]}
            <span className="text-red italic"> {email} </span>
            {text.errorText[1]}
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full flex flex-col gap-y-2 py-5">
      <Title tag="h3" styles="text-center text-2xl font-bold leading-[65px]">
        {renderText()}
      </Title>
    </div>
  );
};

export default SubscriptionPageComponent;
