'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Tag, TaleFormData } from '../../types';
import { useCreateTaleMutation, useUpdateTaleMutation } from '@/app/hooks/mutations/useTalesMutation';
import { useGetTaleByIdQuery } from '@/app/hooks/queries/useTalesQuery';
import { Loader } from '../ui/Loader';
import { MultiValue } from 'react-select';
import SelectField from '../ui/SelectField';
import CustomEditor from '../common/CustomEditor';
import { ArrowBackRounded } from '@mui/icons-material';
import Button from '../ui/Button';

interface TaleFormProps {
  id?: string;
  isEdit?: boolean;
}

export const tags: Tag[] = [
  { value: "Sad Before Bed", label: "Sad Before Bed" },
  { value: "Alone Together", label: "Alone Together" },
  { value: "Lost Letter", label: "Lost Letter" },
  { value: "Secret Diary", label: "Secret Diary" },
  { value: "Grief & Growth", label: "Grief & Growth" },
  { value: "Love — Soft Chaos", label: "Love — Soft Chaos" },
  { value: "Thought Threads", label: "Thought Threads" },
  { value: "Slice of Life", label: "Slice of Life" },
  { value: "Life between Lines", label: "Life between Lines" },
];

export default function TaleForm({ id, isEdit = false }: TaleFormProps) {
  const [formData, setFormData] = useState<TaleFormData>({
    title: '',
    description: '',
    content: '',
    tags: []
  });

  const [formErrors, setFormErrors] = useState({
    title: '',
    description: '',
    content: ''
  });

  const router = useRouter();
  const { mutateAsync: createTale, isPending: isCreating, error: createError } = useCreateTaleMutation();
  const { mutateAsync: updateTale, isPending: isUpdating, error: updateError } = useUpdateTaleMutation();

  const { data, isLoading: isFetching } = useGetTaleByIdQuery(id || '', {
    skip: !id || !isEdit
  });
  const isNewFormat = Array.isArray(data) && data.length === 3;
  const tale = isNewFormat ? data[1] : (data && (Array.isArray(data) ? data[0] : data)) || null;
  const [selectedTags, setSelectedTags] = useState<MultiValue<Tag>>([])
  const isLoading = isCreating || isUpdating || isFetching;
  const error = createError || updateError;

  const handleTagsChange = (newValues: MultiValue<Tag>) => {
    setFormData((prev) => ({
      ...prev,
    }));
    setSelectedTags(newValues)
  }

  useEffect(() => {
    if (tale && isEdit) {
      setFormData({
        title: tale.title,
        description: tale.description,
        content: tale.content,
        tags: tale.tags
      });
      // console.log(tale?.tags/* .map(tag => ({ value: tag, label: tag })) */)
      setSelectedTags(tale?.tags?.map((tag: string) => ({ value: tag, label: tag })) || [])
    }
  }, [tale, isEdit]);

  const validateForm = (): boolean => {
    let valid = true;
    const newErrors = {
      title: '',
      description: '',
      content: ''
    };

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
      valid = false;
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
      valid = false;
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
      valid = false;
    }

    setFormErrors(newErrors);
    return valid;
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear error when typing
    if (formErrors[name as keyof typeof formErrors]) {
      setFormErrors((prev) => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const setContent = (value: string) => {

    setFormData((prev) => ({
      ...prev,
      content: value
    }))
    if (formErrors["content"]) {
      setFormErrors((prev) => ({
        ...prev,
        content: ''
      }));
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }
    const taleData = { ...formData, tags: selectedTags.map(tag => tag.label) }
    // console.log(taleData)
    try {
      if (isEdit && id) {
        await updateTale({ id, taleData });
      } else {
        await createTale(taleData);
      }
      router.push('/admin');
    } catch (err) {
      console.error('Failed to save tale:', err);
    }
  };


  if (isFetching) {
    return (
      <Loader loadingText='Loading Tale...' />
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:px-6 sm:pt-10">

      <div className="mb-6 flex items-center justify-between gap-4">
        <Button
          type="button"
          onClick={() => router.back()}
          variant="ghost"
          className="-ml-2.5"
        >
          <ArrowBackRounded sx={{ fontSize: 18 }} />
          Cancel
        </Button>
        <p className="eyebrow">
          {isEdit ? 'Editing tale' : 'New tale'}
        </p>
      </div>

      {error && (
        <div className="mb-6 rounded-[var(--radius-field)] border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">
          Failed to {isEdit ? 'update' : 'create'} tale. Please try again.
        </div>
      )}

      <form onSubmit={handleSubmit} className="surface p-5 sm:p-8">

        <div className="mb-8">
          <label htmlFor="title" className="label">Title</label>
          <input
            type="text"
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            autoComplete="off"
            className={`w-full border-0 border-b-2 bg-transparent pb-2 font-display text-2xl leading-tight text-ink outline-none transition-colors placeholder:text-muted/50 sm:text-4xl ${formErrors.title
              ? 'border-danger'
              : 'border-line focus:border-brass'
              }`}
            placeholder="Tale title..."
          />
          {formErrors.title && <p className="mt-2 text-xs text-danger">{formErrors.title}</p>}
        </div>

        <div className="mb-8">
          <span className="label">Tags</span>
          <SelectField
            isMulti
            isClearable
            options={tags}
            value={selectedTags}
            onChange={handleTagsChange}
            placeholder="Select tags..."
          />
        </div>

        <div className="mb-8">
          <label htmlFor="description" className="label">Overview</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            className={`field min-h-24 resize-y leading-relaxed ${formErrors.description ? 'border-danger' : ''}`}
            placeholder="Write a brief overview..."
          />
          {formErrors.description && <p className="mt-2 text-xs text-danger">{formErrors.description}</p>}
        </div>

        <div className="mb-8">
          <span className="label">Content</span>
          <div className={`rounded-[var(--radius-card)] ${formErrors.content ? 'ring-1 ring-danger' : ''}`}>
            <CustomEditor content={formData.content} setContent={setContent} showPreview />
          </div>
          {formErrors.content && <p className="mt-2 text-xs text-danger">{formErrors.content}</p>}
        </div>

        <div className="flex items-center justify-between gap-4 border-t border-line pt-6">
          <p className="hidden text-xs text-muted sm:block">
            {isEdit ? 'Changes go live when you save.' : 'The tale appears for readers after you publish.'}
          </p>
          <Button
            type="submit"
            disabled={isLoading}
            variant="primary"
            className="w-full sm:w-auto sm:px-8"
          >
            {isLoading ? (isEdit ? 'Saving...' : 'Publishing...') : (isEdit ? 'Save changes' : 'Publish tale')}
          </Button>
        </div>

      </form>
    </div>
  );
}
