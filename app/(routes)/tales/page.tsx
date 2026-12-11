import dynamic from 'next/dynamic';
import type { Metadata } from 'next';
import HeaderTitle from '@/app/components/common/HeaderTitle';
import TalesRecycleBin from '@/app/components/tales/TalesRecycleBin';

const TalesList = dynamic(() => import('@/app/components/tales/TalesList'));

export const metadata: Metadata = {
  title: 'Tales — Tales For Nights',
  description: 'Stories of love, loss, and the pain that never really fades.',
};

export default function TalesPage() {
  return (
    <>
      <HeaderTitle
        title="Tales"
        subTitle="Stories of love, loss, and the pain that never really fades."
        actions={<TalesRecycleBin />}
      />
      <TalesList />
    </>
  );
}
