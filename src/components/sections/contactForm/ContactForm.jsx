"use client";

import { useId, useRef, useState } from "react";
import Turnstile from "@/components/UI/turnstile/Turnstile";

import Button from "@/components/UI/buttons/Buttons";
import ConsentCheckbox from "@/components/UI/form/ConsentCheckbox";
import { regions } from "@/constants/regions";
import Flag from "@/images/flag.svg";
import Image from "next/image";
import toast from "react-hot-toast";
import { useTranslations } from "next-intl";
import { joinUp } from "@/services/joinService";

const ContactForm = ({ onFormSubmit, section, inputStyle, placeholder, errors, button }) => {
  const [phone, setPhone] = useState("");
  const [selectedOption, setSelectedOption] = useState("");
  const [formError, setFormError] = useState("");
  const [website, setWebsite] = useState(""); // honeypot - людина це поле не бачить
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);
  const [consent, setConsent] = useState(false);
  const consentId = useId();
  const t = useTranslations("Consent");

  const handlePhoneChange = e => {
    setPhone(e.target.value);
    if (formError) setFormError("");
  };

  const handleSelectChange = e => {
    setSelectedOption(e.target.value);
    if (formError) setFormError("");
  };

  const resetForm = () => {
    setFormError("");
    setSelectedOption("");
    setPhone("");
    setWebsite("");
    setConsent(false);
  };

  const handleSubmit = async e => {
    e.preventDefault();

    const numericValue = phone.replace(/\D/g, "");
    const isPhoneValid = numericValue.length >= 9 && numericValue.length <= 12;

    if (isPhoneValid && selectedOption) {
      if (!consent) {
        setFormError(t("required"));
        return;
      }
      if (!captchaToken) {
        toast.error("Підтвердіть, що ви не робот");
        return;
      }
      try {
        const res = await joinUp({
          region: selectedOption,
          phone,
          consent,
          website,
          turnstileToken: captchaToken,
        });

        if (res) {
          setFormError("");
          resetForm();

          if (onFormSubmit) {
            onFormSubmit();
          }

          toast.success("Запит успішно відправлено!");
        }
      } catch (error) {
        toast.error(error.message || "Сталася помилка. Спробуйте ще раз.");
      } finally {
        captchaRef.current?.reset(); // токен одноразовий
      }
    } else {
      if (!isPhoneValid && !selectedOption) {
        setFormError(errors[0]);
      } else if (!isPhoneValid) {
        setFormError(errors[1]);
      } else if (!selectedOption) {
        setFormError(errors[2]);
      }
    }
  };

  return (
    <form className="flex flex-col gap-y-5 pb-7 relative" onSubmit={handleSubmit} noValidate>
      <div className="w-full h-full relative">
        <input
          type="text"
          name="phone"
          autoComplete="tel"
          inputMode="tel"
          maxLength={30}
          required
          value={phone}
          onChange={handlePhoneChange}
          placeholder="+38 (___) ___-__-__"
          className={`w-full ${
            section === "modal" ? "md:w-full" : "md:w-4/5"
          } py-5 pl-[70px] pr-5 text-lg border-0 focus:outline-none focus:shadow-none rounded-full h-14 ${
            inputStyle === "bg-white" ? "bg-bgGrey" : "bg-[#f9f0da]"
          }`}
        />
        <Image
          src={Flag}
          width={40}
          height={30}
          alt="прапор України"
          className="w-10 absolute left-10 top-1/2 transform -translate-x-1/2 -translate-y-1/2"
        />
      </div>

      <select
        name="region"
        required
        value={selectedOption}
        onChange={handleSelectChange}
        className={`text-[15px] ${section === "modal" ? "w-full" : "w-full md:w-4/5"} ${
          inputStyle === "bg-white" ? "bg-bgGrey" : "bg-[#f9f0da]"
        } rounded-full h-14 py-4 px-5 focus:outline-none focus:shadow-none relative`}
      >
        <option value="" disabled>
          {placeholder}
        </option>
        {regions.map((region, index) => (
          <option key={index} value={region}>
            {region}
          </option>
        ))}
      </select>

      {/* honeypot: приховане від людей поле-пастка для ботів */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={e => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] opacity-0 pointer-events-none"
      />

      <ConsentCheckbox
        id={consentId}
        checked={consent}
        onChange={value => {
          setConsent(value);
          setFormError("");
        }}
        className={section === "modal" ? "w-full" : "w-full md:w-4/5"}
      />

      <Turnstile ref={captchaRef} onToken={setCaptchaToken} />

      <Button view="red" btnType="submit" style={section === "modal" ? "mx-auto mb-7" : ""} icon>
        {button}
      </Button>
      {formError && <p className="text-red absolute -bottom-1 left-1 italic">{formError}</p>}
    </form>
  );
};

export default ContactForm;
