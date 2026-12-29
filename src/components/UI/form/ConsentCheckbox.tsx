import { useTranslations } from "next-intl";
import { PRIVACY_PATH } from "@/constants/consent";
import { Link } from "@/navigation";

type Props = {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  invalid?: boolean;
  className?: string;
};

const ConsentCheckbox = ({ id, checked, onChange, invalid, className = "" }: Props) => {
  const t = useTranslations("Consent");

  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <input
        id={id}
        type="checkbox"
        required
        checked={checked}
        onChange={e => onChange(e.target.checked)}
        aria-invalid={invalid}
        className="mt-1 w-5 h-5 shrink-0 accent-red cursor-pointer"
      />
      <label htmlFor={id} className="text-[15px] text-grey">
        {t("checkbox")} {/* нова вкладка, щоб не загубити заповнену форму */}
        <Link href={PRIVACY_PATH} target="_blank" className="text-red underline underline-offset-2">
          {t("policy")}
        </Link>
      </label>
    </div>
  );
};

export default ConsentCheckbox;
