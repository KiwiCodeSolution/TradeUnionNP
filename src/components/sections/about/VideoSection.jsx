import BaseSection from "@/components/BaseSection";
import Wrapper from "@/components/Wrapper";
import { YOUTUBE_ALLOW, youtubeFacade } from "@/utils/youtubeFacade";
import { useTranslations } from "next-intl";

const VIDEOS = ["vRKRXjHTWAo", "lxWLxcB0o4k"];

const VideoSection = () => {
  const t = useTranslations("Consent");

  return (
    <BaseSection style={"my-8 md:my-16"}>
      <Wrapper styles={"grid grid-cols-1 xl:grid-cols-2 gap-5"}>
        {VIDEOS.map(id => (
          <iframe
            key={id}
            srcDoc={youtubeFacade(`/embed/${id}`, t("video"))}
            title="YouTube video player"
            allow={YOUTUBE_ALLOW}
            allowFullScreen
            className="w-full h-[315px] xl:h-[400px] mx-auto border-0"
          ></iframe>
        ))}
      </Wrapper>
    </BaseSection>
  );
};

export default VideoSection;
