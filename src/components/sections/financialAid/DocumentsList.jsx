"use client";

import Image from "next/image";
import Bookmark from "@/images/bookmark.svg";
import { useState } from "react";
import Modal from "@/components/UI/modal/Modal";
import ListItem from "@/components/UI/items/ListItem";
import { BaseURL } from "@/constants/BaseUrl";

const DocumentsList = ({ documents, button, link }) => {
  const [isOpenModal, setIsOpenModal] = useState(false);
  const [currentDocument, setCurrentDocument] = useState("");

  function handleCurrentDoc(filter) {
    setIsOpenModal(true);
    setCurrentDocument(documents.find((doc, index) => index === filter));
  }

  return (
    <>
      <ul className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8 mt-10">
        {documents.map((el, index) => (
          <li
            className="w-full flex flex-col items-start justify-between bg-white rounded-2xl gap-y-4 px-8 py-6 relative"
            key={el.title}
          >
            <Image
              src={Bookmark}
              width={23}
              height={24}
              alt="червона закладка"
              className="absolute -top-2 left-7"
            />
            <h3 className="text-2xl font-bold">{el.title}</h3>
            <p className="text-lg text-grey">{el.text}</p>
            <div className="w-full flex flex-col gap-y-8 items-start">
              <button
                className="tap-area text-lg text-red hover:underline hover:underline-offset-2"
                onClick={() => handleCurrentDoc(index)}
              >
                {button} <span> &gt;</span>
              </button>
              <a
                href={`${BaseURL}files/${el.file}`}
                target="_blank"
                className="tap-area text-lg text-red hover:underline hover:underline-offset-2"
              >
                {link} <span> &gt;</span>
              </a>
            </div>
          </li>
        ))}
      </ul>
      {currentDocument && (
        <Modal onClose={() => setIsOpenModal(false)} isOpen={isOpenModal}>
          <ul className="flex flex-col gap-y-3 max-h-[500px] xl:max-h-fit px-8 overflow-auto py-12">
            {currentDocument.points.map((el, index) => (
              <ListItem item={el} gap={5} key={el} />
            ))}
            {currentDocument.additional_text && (
              <p className="text-sm text-grey mt-5">{currentDocument.additional_text}</p>
            )}
          </ul>
        </Modal>
      )}
    </>
  );
};

export default DocumentsList;
