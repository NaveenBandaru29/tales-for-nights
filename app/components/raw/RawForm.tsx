// components/raw/RawForm.tsx
'use client';
import dynamic from 'next/dynamic';
import { useCreateRawMutation } from '@/app/hooks/mutations/useRawMutation';
import { useState } from 'react';
import { MultiValue } from "react-select"
import SelectField from '../ui/SelectField';
import Button from '../ui/Button';
import { Loader } from '../ui/Loader';
import { useCreateCharmMutation } from '@/app/hooks/mutations/useCharmMutation';
const CustomEditor = dynamic(() => import('../common/CustomEditor'), { ssr: false, loading: () => <Loader loadingText='Loading Editor...' /> })

export interface Tag {
	value: string;
	label: string;
}

export const tags: Tag[] = [
	{ value: "in love", label: "In Love" },
	{ value: "life sucks", label: "Life Sucks" },
	{ value: "feel pain", label: "Feel Pain" },
	{ value: "mother earth", label: "Mother Earth" },
	{ value: "sad truth", label: "Sad Truth" },
	{ value: "brotherhood", label: "Brotherhood" },
	{ value: "be young", label: "Be Young" },
	{ value: "corporate coolie", label: "Corporate Coolie" },
	{ value: "isn't it funny", label: "Isn't It Funny" },
	{ value: "socho zara", label: "Socho Zara" },
	{ value: "anime", label: "Anime" },

];

export interface RawFormPorps {
	handleFormClose: () => void;
	identifier: "RAW" | "CHARM"
}

export default function RawForm({ handleFormClose, identifier }: RawFormPorps) {
	const [content, setContent] = useState('');
	const [selectedTags, setSelectedTags] = useState<MultiValue<Tag>>([])
	const { mutateAsync: createRaw, isPending: isLoading } = useCreateRawMutation();
	const { mutateAsync: createCharm, isPending: isAdding } = useCreateCharmMutation();

	const handleTagsChange = (newValues: MultiValue<Tag>) => {
		setSelectedTags(newValues)
	}

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!content.trim()) return;
		const allTags = selectedTags.map((tag: Tag) => tag.label) || []
		const data = {
			content,
			pinned: false,
			tags: allTags
		}
		try {
			if (identifier === "RAW") {
				await createRaw(data);
			}
			else {
				await createCharm(data);
			}
			setContent(''); // Clear form after successful submission
			setSelectedTags([])
		} catch (err) {
			console.error(`Failed to create ${identifier}:`, err);
		}
		handleFormClose()
	};

	return (
		<form
			onSubmit={handleSubmit}
			className="surface mb-4 space-y-5 p-5 sm:p-8"
		>
			<p className="eyebrow">
				{identifier === "RAW" ? "New raw" : "New charm"}
			</p>

			<div className="flex flex-col gap-4">
				<CustomEditor
					placeholder="Enter content..."
					showPreview
					content={content}
					setContent={setContent}
				/>
				{identifier === "RAW" && <SelectField
					isMulti
					isClearable
					options={tags}
					value={selectedTags}
					onChange={handleTagsChange}
					placeholder="Select or Create a tag..."
				/>}
			</div>

			<div className="flex gap-2 border-t border-line pt-5">
				<Button
					type="submit"
					disabled={isLoading || isAdding || !content.trim()}
					variant="primary"
				>
					{(isLoading || isAdding) ? 'Adding...' : 'Add'}
				</Button>
				<Button
					type="button"
					onClick={handleFormClose}
					variant="secondary"
				>
					Cancel
				</Button>
			</div>
		</form>
	);
}
