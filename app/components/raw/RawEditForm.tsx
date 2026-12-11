import React, { useState } from "react";
import { Tag, tags } from "./RawForm";
import dynamic from "next/dynamic";
import { Raw } from "@/app/types/Raw";
import { MultiValue } from "react-select";
import SelectField from "../ui/SelectField";
import Button from "../ui/Button";
import { Loader } from "../ui/Loader";
const CustomEditor = dynamic(() => import('../common/CustomEditor'), { ssr: false, loading: () => <Loader loadingText='Loading Editor...' /> })

interface RawEditFormProps {
  raw: Raw;
  isUpdating: boolean;
  handleSave: (id: string, updatedRaw: Raw) => void;
  handleCancel: () => void;
  identifier: 'RAW' | 'CHARM'
}

const RawEditForm = ({ handleSave, isUpdating, raw, handleCancel, identifier }: RawEditFormProps) => {
  const [rawContent, setRawContent] = useState<string>(raw.content || "");

  const [selectedRawTags, setSelectedRawTags] = useState<MultiValue<Tag>>(
    raw.tags.map((tagLabel: string) => {
      const existingTag = tags.find((tag: Tag) => tag.label === tagLabel);
      return existingTag ? existingTag : { label: tagLabel, value: tagLabel.toLowerCase() };
    })
  );

  const handleTagsChange = (newValues: MultiValue<Tag>) => {
    setSelectedRawTags(newValues);
  };

  const onSubmit = () => {
    const updatedTags = selectedRawTags.map(tag => tag.label);
    handleSave(raw._id, { ...raw, content: rawContent, tags: updatedTags });
  };

  return (
    <div className="surface relative z-10 flex flex-col gap-4 p-5 sm:p-8">
      <p className="eyebrow">
        Editing {identifier === "RAW" ? "raw" : "charm"}
      </p>

      <CustomEditor
        placeholder="Enter content..."
        showPreview
        content={rawContent}
        setContent={setRawContent}
      />

      {identifier === "RAW" && (
        <SelectField
          isMulti
          isClearable
          options={tags}
          value={selectedRawTags}
          onChange={handleTagsChange}
          getOptionLabel={(tag: Tag) => tag.label}
          getOptionValue={(tag: Tag) => tag.value}
          placeholder="Select or create a tag..."
          className="w-full"
        />
      )}

      <div className="flex gap-2 border-t border-line pt-4">
        <Button
          type="button"
          onClick={onSubmit}
          disabled={isUpdating}
          variant="primary"
        >
          {isUpdating ? "Saving..." : "Save"}
        </Button>
        <Button
          type="button"
          onClick={handleCancel}
          variant="secondary"
        >
          Cancel
        </Button>
      </div>
    </div>
  );
};

export default RawEditForm;
