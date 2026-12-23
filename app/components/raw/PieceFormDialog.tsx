'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';
import { useMediaQuery, useTheme } from '@mui/material';
import type { MultiValue } from 'react-select';
import AppDialog from '@/app/components/ui/AppDialog';
import Button from '@/app/components/ui/Button';
import { EditorSkeleton } from '@/app/components/ui/Loader';
import SelectField, { type OptionsType } from '@/app/components/ui/SelectField';
import { useConfirm, useNotify } from '@/app/context/ConfirmProvider';
import type { Raw, RawFormData } from '@/app/types/Raw';
import { isBlankHtml } from '@/app/utils/plainText';

const CustomEditor = dynamic(() => import('../common/CustomEditor'), {
  ssr: false,
  loading: () => <EditorSkeleton />,
});

const tagOptions: OptionsType[] = [
  { value: 'in love', label: 'In Love' },
  { value: 'life sucks', label: 'Life Sucks' },
  { value: 'feel pain', label: 'Feel Pain' },
  { value: 'mother earth', label: 'Mother Earth' },
  { value: 'sad truth', label: 'Sad Truth' },
  { value: 'brotherhood', label: 'Brotherhood' },
  { value: 'be young', label: 'Be Young' },
  { value: 'corporate coolie', label: 'Corporate Coolie' },
  { value: "isn't it funny", label: "Isn't It Funny" },
  { value: 'socho zara', label: 'Socho Zara' },
  { value: 'anime', label: 'Anime' },
];

const toOption = (label: string): OptionsType =>
  tagOptions.find((option) => option.label === label) ?? { label, value: label.toLowerCase() };

interface PieceFormDialogProps {
  identifier: 'RAW' | 'CHARM';
  open: boolean;
  onClose: () => void;
  /** The piece to edit. Without it, the form adds a new one. */
  piece?: Raw | null;
  /** The dialog closes when this resolves and shows the message when it fails. */
  onSave: (data: RawFormData) => Promise<unknown>;
}

/** Add or edit a raw or a charm in a pop-up, so the list behind it stays still. */
export default function PieceFormDialog({ open, ...props }: PieceFormDialogProps) {
  const { onClose, piece } = props;
  const isPhone = useMediaQuery(useTheme().breakpoints.down('sm'));
  const confirm = useConfirm();
  const [hasChanges, setHasChanges] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const close = () => {
    setHasChanges(false);
    onClose();
  };

  const requestClose = () => {
    if (!hasChanges) return close();

    void confirm({
      actionType: 'remove',
      title: 'Discard your changes?',
      description: 'What you wrote here will be lost.',
      confirmText: 'Discard',
      cancelText: 'Keep writing',
      onConfirm: close,
    });
  };

  return (
    <AppDialog
      open={open}
      onClose={requestClose}
      title={`${piece ? 'Edit' : 'New'} ${props.identifier === 'RAW' ? 'raw' : 'charm'}`}
      maxWidth="md"
      fullScreen={isPhone}
      // A click outside must not lose the text.
      closeOnOutsideClick={false}
      isBusy={isSaving}
    >
      <PieceForm
        // A cached copy shows first; a newer one from the server replaces it.
        key={piece ? `${piece._id}-${piece.updatedAt}` : 'new'}
        {...props}
        onClose={close}
        onCancel={requestClose}
        isSaving={isSaving}
        setIsSaving={setIsSaving}
        setHasChanges={setHasChanges}
      />
    </AppDialog>
  );
}

interface PieceFormProps extends Omit<PieceFormDialogProps, 'open'> {
  onCancel: () => void;
  isSaving: boolean;
  setIsSaving: (value: boolean) => void;
  setHasChanges: (value: boolean) => void;
}

function PieceForm({
  identifier,
  piece,
  onSave,
  onClose,
  onCancel,
  isSaving,
  setIsSaving,
  setHasChanges,
}: PieceFormProps) {
  const [content, setContent] = useState(piece?.content ?? '');
  const [tags, setTags] = useState<MultiValue<OptionsType>>(() => (piece?.tags ?? []).map(toOption));
  const [error, setError] = useState('');
  const notify = useNotify();

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (isSaving || isBlankHtml(content)) return;

    setError('');
    setIsSaving(true);
    try {
      await onSave({ content, pinned: piece?.pinned ?? false, tags: tags.map((tag) => tag.label) });
      onClose();
      notify(piece ? 'Changes saved.' : `${identifier === 'RAW' ? 'RAW' : 'Charm'} added.`);
    } catch (err) {
      // Keep the form open, so the text is not lost.
      setError(err instanceof Error && err.message ? err.message : 'Could not save. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-5 pb-5 sm:px-6">
        <CustomEditor
          placeholder="Enter content..."
          showPreview
          content={content}
          setContent={(html) => {
            setContent(html);
            setHasChanges(piece ? html !== piece.content : !isBlankHtml(html) || tags.length > 0);
          }}
        />
        {identifier === 'RAW' && (
          // Enter picks a tag here. It must not save the piece.
          <div onKeyDown={(event) => event.key === 'Enter' && event.preventDefault()}>
            <SelectField
              isMulti
              isClearable
              options={tagOptions}
              value={tags}
              onChange={(value) => {
                setTags(value);
                setHasChanges(true);
              }}
              placeholder="Select or create a tag..."
              label="Tags"
              className="w-full"
              overDialog
            />
          </div>
        )}
        {error && (
          <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 px-4 py-3 text-sm text-danger">
            {error}
          </p>
        )}
      </div>

      <div className="flex justify-end gap-2 border-t border-line px-5 py-4 sm:px-6">
        <Button type="button" variant="secondary" onClick={onCancel} disabled={isSaving}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" disabled={isSaving || isBlankHtml(content)}>
          {isSaving ? 'Saving...' : piece ? 'Save' : 'Add'}
        </Button>
      </div>
    </form>
  );
}
