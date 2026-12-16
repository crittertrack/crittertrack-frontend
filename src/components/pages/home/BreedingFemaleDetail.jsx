import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import breedingAnimalsApi from '../../../utils/breedingAnimalsApi';
import { formatAnimalDisplayName } from '../../../utils/animalDisplayName';

export default function BreedingFemaleDetail({ id_public: propIdPublic }) { const params = useParams(); const id_public = propIdPublic || params.id_public;
  const navigate = useNavigate();
  const [animal, setAnimal] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadAnimal = async () => {
      try {
        const result = await breedingAnimalsApi.fetchAllAnimalsPublic();
        const found = result.find(a => a.id_public === id_public);
        setAnimal(found || null);
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    loadAnimal();
  }, [id_public]);

  if (loading) return <div className="p-6">Loading...</div>;
  if (!animal) return <div className="p-6">Not found</div>;

  return (
    <div className="min-h-screen bg-page-bg p-6">
      <div className="max-w-4xl mx-auto">
        <button onClick={() => navigate('/morningstar/breeding-females')} className="mb-4 flex items-center gap-2"><ArrowLeft size={20} /> Back</button>
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h1 className="text-3xl font-bold mb-4">{formatAnimalDisplayName(animal)}</h1>
          {animal.imageUrl && <img src={animal.imageUrl} alt={animal.name} className="w-full max-w-md rounded-lg mb-6" />}
          <div className="grid grid-cols-2 gap-4">
            <div><strong>ID:</strong> {animal.id_public}</div>
            <div><strong>Species:</strong> {animal.species}</div>
            <div><strong>Gender:</strong> {animal.gender}</div>
            <div><strong>Color:</strong> {animal.color}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
