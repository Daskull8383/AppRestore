import { useCallback, useEffect, useState } from 'react';
import { Modal } from './components/ui';
import { Header } from './sections/Header';
import { Hero } from './sections/Hero';
import { Features } from './sections/Features';
import { HowItWorks } from './sections/HowItWorks';
import { Showcase } from './sections/Showcase';
import { Download } from './sections/Download';
import { Changelog } from './sections/Changelog';
import { InstallGuide } from './sections/InstallGuide';
import { MacInstall } from './sections/MacInstall';
import { Security, Faq, FinalCta, Footer, PrivacyDoc, TermsDoc } from './sections/Rest';
import { useReleases } from './lib/releases';
import { useParallax } from './lib/parallax';

type Doc = 'install' | 'mac-install' | 'privacy' | 'terms' | null;
const titles: Record<Exclude<Doc, null>, string> = {
  install: 'Инструкция по установке',
  'mac-install': 'Как открыть APP RESTORE на Mac',
  privacy: 'Политика конфиденциальности',
  terms: 'Условия использования',
};
const docFromHash = (): Doc => {
  const h = location.hash.slice(1);
  return h === 'install' || h === 'mac-install' || h === 'privacy' || h === 'terms' ? h : null;
};

export default function App() {
  const releases = useReleases();
  useParallax();
  const latest = releases.status === 'ready' ? releases.data.latest : null;
  const [doc, setDoc] = useState<Doc>(docFromHash);

  // #install, #privacy, #terms are shareable deep links to the dialogs.
  useEffect(() => {
    const on = () => {
      const d = docFromHash();
      if (d) setDoc(d);
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);

  const open = useCallback((d: Exclude<Doc, null>) => {
    history.replaceState(null, '', `#${d}`);
    setDoc(d);
  }, []);
  const close = useCallback(() => {
    if (docFromHash()) history.replaceState(null, '', location.pathname + location.search);
    setDoc(null);
  }, []);

  return (
    <>
      <a className="skip" href="#main">Перейти к содержимому</a>
      <Header />
      <main id="main">
        <Hero />
        <Features />
        <HowItWorks />
        <Showcase />
        <Download state={releases} onInstall={() => open('install')} onMacDownload={() => open('mac-install')} />
        <Changelog state={releases} />
        <Security />
        <Faq />
        <FinalCta />
      </main>
      <Footer latest={latest} onDoc={open} />
      <Modal open={doc !== null} onClose={close} title={doc ? titles[doc] : ''}>
        {doc === 'install' && <InstallGuide latest={latest} />}
        {doc === 'mac-install' && <MacInstall fileUrl={latest?.assets.mac?.url} fileName={latest?.assets.mac?.name} sha256={latest?.assets.mac?.sha256} />}
        {doc === 'privacy' && <PrivacyDoc />}
        {doc === 'terms' && <TermsDoc />}
      </Modal>
    </>
  );
}
