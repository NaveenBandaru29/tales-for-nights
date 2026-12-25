interface UnfoldProps {
  open: boolean;
  id?: string;
  children: React.ReactNode;
}

/** Content that opens and closes in place. While it is closed, nothing in it can be reached. */
export default function Unfold({ open, id, children }: UnfoldProps) {
  return (
    <div id={id} className="t-unfold" data-open={open} inert={!open}>
      <div className="t-unfold__inner">{children}</div>
    </div>
  );
}
