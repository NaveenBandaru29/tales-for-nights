import React from 'react';

const Footer = () => {
  return (
    <footer className="w-full border-t border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left">
        <p className="text-xs text-muted">
          &copy; {new Date().getFullYear()} Tales For Nights, All Rights Reserved.
        </p>
        <p className="font-display text-sm italic text-muted">
          I walk, I weep, I write.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
