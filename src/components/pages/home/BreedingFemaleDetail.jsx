import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, CalendarDays, Dna, Heart, Users, PawPrint, Image as ImageIcon, ShieldCheck, Baby } from 'lucide-react';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';

export default function BreedingFemaleDetail({ id_public: propIdPublic }) {
  const params = useParams();
  const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();
  const [male, setMale] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnimal = async () => {
      try {
        const allAnimals = await breedingAnimalsApi.fetchAllAnimalsPublic();
        const detail = allAnimals.find(a => a.id_public === id_public); if (!detail) { setMale(null); return; }
        const [mother, father] = await Promise.all([
          detail.damId_public ? allAnimals.find(a => a.id_public === detail.damId_public) : null,
          detail.sireId_public ? allAnimals.find(a => a.id_public === detail.sireId_public) : null
        ]);
        setMale({ ...detail, parents: { mother, father } });
      } catch (err) {
        console.error(err);
        setMale(null);
      } finally {
        setLoading(false);
      }
    };
    if (id_public) loadAnimal();
  }, [id_public]);

  if (loading) return <div className="p-8 text-center"><PawPrint size={32} className="mx-auto text-primary mb-3" /><p>Loading...</p></div>;
  if (!male) return <div className="p-8 text-center"><p>Not found</p><button onClick={() => navigate('/morningstar/breeding-females')} className="mt-4 text-primary">Back</button></div>;

  const displayName = formatAnimalDisplayName(male);
  const variety = [male?.color, male?.markings, male?.coat].filter(Boolean).join(' ');

  return (
    <div className="bg-white dark:bg-dark-card-bg rounded-xl shadow-lg p-5 sm:p-8">
      <button onClick={() => navigate('/morningstar/breeding-females')} className="flex items-center gap-2 text-sm text-gray-500 hover:text-primary mb-7"><ArrowLeft size={16} />Back to Breeding females</button>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
        <div>
          {male.imageUrl ? <img src={male.imageUrl} alt={displayName} className="w-full aspect-square rounded-xl object-cover" /> : <div className="w-full aspect-square rounded-xl bg-gray-100 flex items-center justify-center"><ImageIcon size={48} className="text-gray-400" /></div>}
        </div>
        <div>
          <p className="text-xs uppercase tracking-widest text-primary font-semibold mb-2">Breeding female</p>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-5">{displayName}</h1>
          <div className="h-1 w-full rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent mb-5" />
          {male.projects?.length > 0 && <div className="flex flex-wrap gap-2 mb-5">{male.projects.map(p => <span key={p} className="px-3 py-1 text-xs rounded-full bg-page-bg text-gray-700">{p}</span>)}</div>}
          <div className="space-y-3 text-sm">
            {variety && <div className="flex gap-3"><PawPrint size={17} className="text-primary mt-0.5" /><div><span className="font-semibold">Variety</span><p>{variety}</p></div></div>}
            {male.carrierTraits && <div className="flex gap-3"><Dna size={17} className="text-primary mt-0.5" /><div><span className="font-semibold">Carried genes</span><p>{male.carrierTraits}</p></div></div>}
            {male.birthDate && <div className="flex gap-3"><CalendarDays size={17} className="text-primary mt-0.5" /><div><span className="font-semibold">Birthdate</span><p>{new Date(male.birthDate).toLocaleDateString()}</p></div></div>}
            {male.geneticCode && <div className="flex gap-3"><Dna size={17} className="text-primary mt-0.5" /><div><span className="font-semibold">Genetic Code</span><p>{male.geneticCode}</p></div></div>}
          </div>
        </div>
      </div>
      <div className="h-1 w-full rounded-full bg-gradient-to-r from-primary/90 via-primary/60 to-transparent mt-10 mb-7" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-2xl border-2 border-primary bg-white p-5"><div className="flex items-center gap-2 mb-4"><Users size={19} className="text-primary" /><h3 className="text-lg font-semibold">Family & pedigree</h3></div>{male.parents?.mother || male.parents?.father ? <div className="grid grid-cols-2 gap-4">{male.parents.mother && <div className="rounded-lg bg-gray-50 p-4"><p className="text-xs text-gray-500 mb-2">Mother</p><p className="font-semibold text-sm">{formatAnimalDisplayName(male.parents.mother)}</p></div>}{male.parents.father && <div className="rounded-lg bg-gray-50 p-4"><p className="text-xs text-gray-500 mb-2">Father</p><p className="font-semibold text-sm">{formatAnimalDisplayName(male.parents.father)}</p></div>}</div> : <p className="text-sm text-gray-500 italic">No parent information recorded.</p>}</div>
        <div className="rounded-2xl border-2 border-primary bg-white p-5"><div className="flex items-center gap-2 mb-4"><Heart size={19} className="text-primary" /><h3 className="text-lg font-semibold">About {displayName}</h3></div>{male.about ? <p className="text-sm leading-relaxed">{male.about}</p> : <p className="text-sm text-gray-500 italic">No introduction added yet.</p>}</div>
        <div className="rounded-2xl border-2 border-primary bg-white p-5"><div className="flex items-center gap-2 mb-4"><Baby size={19} className="text-primary" /><h3 className="text-lg font-semibold">Breeding information</h3></div><div className="grid grid-cols-2 gap-3"><div className="rounded-lg bg-gray-50 p-4"><p className="text-xs text-gray-500 mb-1">Status</p><p className="text-sm font-medium">{(male.offspringCount || 0) > 0 ? 'Proven' : 'Not yet proven'}</p></div><div className="rounded-lg bg-gray-50 p-4"><p className="text-xs text-gray-500 mb-1">Litters</p><p className="text-sm font-medium">{male.litterCount ?? 0}</p></div><div className="rounded-lg bg-gray-50 p-4"><p className="text-xs text-gray-500 mb-1">Offspring</p><p className="text-sm font-medium">{male.offspringCount ?? 0}</p></div></div></div>
        <div className="rounded-2xl border-2 border-primary bg-white p-5"><div className="flex items-center gap-2 mb-4"><ShieldCheck size={19} className="text-primary" /><h3 className="text-lg font-semibold">Health information</h3></div>{male.healthStatus ? <div className="space-y-2">{male.healthStatus && <div className="rounded-lg bg-gray-50 p-4"><p className="text-xs text-gray-500 mb-1">Health status</p><p className="text-sm font-medium">{male.healthStatus}</p></div>}</div> : <p className="text-sm text-gray-500 italic">No health information recorded.</p>}</div>
      </div>
    </div>
  );
}


