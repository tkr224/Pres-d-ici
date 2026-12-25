// @ts-nocheck
'use client';
import { Fragment, useState, useRef, useEffect } from 'react';
import { useGarde, Ecran, Entete, Bouton } from '@/components/ui';
import { validerCode, vibrer, gnf } from '@/lib/store';
import { CheckCircleIcon, ScanIcon, CameraIcon, KeyboardIcon } from '@phosphor-icons/react';
function Page() {
  useGarde('pro');
  let [etat1, setEtat1] = useState('');
  let [etat2, setEtat2] = useState(null);
  let [etat3, setEtat3] = useState(false);
  let [etat4, setEtat4] = useState(false);
  let o = useRef(null);
  let V = async (e) => {
    if (etat4) {
      return;
    }
    setEtat4(true);
    let t = await validerCode(e);
    setEtat4(false);
    setEtat2(t);
    vibrer(t.ok ? [10, 40, 10] : [40, 60, 40]);
    if (t.ok) {
      setEtat3(false);
      setEtat1('');
    }
  };
  useEffect(() => {
    if (!etat3) {
      return;
    }
    let e = null;
    let a = false;
    (async () => {
      try {
        e = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
          },
        });
        if (!o.current) {
          return;
        }
        o.current.srcObject = e;
        await o.current.play();
        let t = window.BarcodeDetector;
        if (!t) {
          setEtat2({
            erreur: 'Ton téléphone ne lit pas les QR ici : tape le code à 6 chiffres.',
          });
          return;
        }
        let l = new t({
          formats: ['qr_code'],
        });
        let r = async () => {
          if (!a && o.current) {
            try {
              var e;
              let a = await l.detect(o.current);
              if ((e = a[0]) == null ? undefined : e.rawValue) {
                await V(a[0].rawValue);
                return;
              }
            } catch (e) {}
            setTimeout(r, 350);
          }
        };
        r();
      } catch (e) {
        setEtat2({
          erreur: 'Caméra refusée. Tape le code à 6 chiffres.',
        });
        setEtat3(false);
      }
    })();
    return () => {
      a = true;
      if (e != null) {
        e.getTracks().forEach((e) => e.stop());
      }
    };
  }, [etat3]);
  return (
    <Ecran>
      <Entete titre="Scanner un QR" retour="/pro/" />
      {(etat2 == null ? undefined : etat2.ok) ? (
        <div className="flex flex-col items-center text-center gap-3 py-10 sheet-in">
          <CheckCircleIcon size={64} weight="fill" className="text-ok" />
          <h1 className="text-2xl font-bold">RDV validé</h1>
          <p className="text-sm text-doux">
            {etat2.client} · {etat2.service}
            {etat2.total ? ` · ${gnf(etat2.total)}` : ''}
          </p>
          <p className="text-xs text-doux max-w-[280px]">Le client va recevoir une demande d’avis. Bon travail !</p>
          <Bouton onClick={() => setEtat2(null)}>Scanner un autre QR</Bouton>
        </div>
      ) : (
        <>
          <div className="relative aspect-square rounded-3xl overflow-hidden bg-nuit flex items-center justify-center">
            {etat3 ? (
              <video ref={o} playsInline={true} muted={true} className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <ScanIcon size={64} weight="bold" className="text-[#A1A1AA]" />
            )}
            <span className="absolute inset-10 border-2 border-lime rounded-2xl pointer-events-none" />
          </div>
          {!etat3 && (
            <Bouton
              onClick={() => {
                setEtat2(null);
                setEtat3(true);
              }}
              icone={<CameraIcon size={18} weight="bold" />}
            >
              Ouvrir la caméra
            </Bouton>
          )}
          <div className="flex flex-col gap-2 p-4 rounded-2xl bg-surface border border-ligne">
            <span className="text-[13px] font-semibold text-doux flex items-center gap-1.5">
              <KeyboardIcon size={16} weight="bold" />
              Ou tape le code sous le QR
            </span>
            <div className="flex gap-2">
              <input
                inputMode="numeric"
                maxLength={6}
                value={etat1}
                onChange={(e) => setEtat1(e.target.value.replace(/\D/g, ''))}
                placeholder="123456"
                className="flex-1 h-12 px-3.5 rounded-xl border border-ligne bg-fond font-mono text-lg tracking-[0.3em]"
              />
              <Bouton disabled={etat1.length !== 6 || etat4} onClick={() => V(etat1)}>
                {etat4 ? '…' : 'Valider'}
              </Bouton>
            </div>
          </div>
          {(etat2 == null ? undefined : etat2.erreur) && (
            <p role="alert" className="text-sm font-semibold text-alerte text-center">
              {etat2.erreur}
            </p>
          )}
          <p className="text-xs text-doux text-center">Valable le jour du RDV. Un QR ne marche qu’une seule fois.</p>
        </>
      )}
    </Ecran>
  );
}
export default Page;
