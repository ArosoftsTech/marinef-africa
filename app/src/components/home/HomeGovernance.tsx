import ImpactMetrics from '../ImpactMetrics';
import HomeCharter from './HomeCharter';

export default function HomeGovernance({ setActiveView }: { setActiveView: (v: string) => void }) {
  return (
    <>
      <ImpactMetrics />
      <HomeCharter setActiveView={setActiveView} />
    </>
  );
}
