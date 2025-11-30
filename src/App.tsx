import React, { useState, useMemo } from 'react';
import { Calculator, GraduationCap, Star, Trophy, BookOpen, PenTool, Award, Target } from 'lucide-react';

interface Grades {
  [key: string]: number;
}

interface Options {
  latin: boolean;
  chorale: boolean;
  sectionSportive: 'non' | 'foot' | 'badminton';
}

function App() {
  const [options, setOptions] = useState<Options>({
    latin: false,
    chorale: false,
    sectionSportive: 'non'
  });

  const [controleContinu, setControleContinu] = useState<Grades>({
    francais: 0,
    mathematiques: 0,
    histoireGeo: 0,
    lv1: 0,
    lv2: 0,
    svt: 0,
    physique: 0,
    technologie: 0,
    eps: 0,
    artsPlastiques: 0,
    educationMusicale: 0,
    latin: 0,
    chorale: 0,
    sectionSportive: 0
  });

  const [epreuves, setEpreuves] = useState<Grades>({
    francais: 0,
    mathematiques: 0,
    histoireGeo: 0,
    sciences: 0,
    oral: 0
  });

  const [estimationMode, setEstimationMode] = useState<boolean>(true);

  const matieresTitles: { [key: string]: string } = {
    francais: 'Français',
    mathematiques: 'Mathématiques',
    histoireGeo: 'Histoire-Géographie/EMC',
    lv1: 'LV1',
    lv2: 'LV2',
    svt: 'SVT',
    physique: 'Sciences Physiques',
    technologie: 'Technologie',
    eps: 'EPS',
    artsPlastiques: 'Arts plastiques',
    educationMusicale: 'Éducation musicale',
    latin: 'Latin',
    chorale: 'Chorale',
    sectionSportive: 'Section sportive'
  };

  const epreuvesTitles: { [key: string]: string } = {
    francais: 'Français',
    mathematiques: 'Mathématiques',
    histoireGeo: 'Histoire-Géo + EMC',
    sciences: 'Sciences',
    oral: 'Oral'
  };

  // Estimation automatique des notes d'épreuves
  const estimatedGrades = useMemo(() => {
    if (!estimationMode) return epreuves;
    
    return {
      francais: controleContinu.francais || 0,
      mathematiques: controleContinu.mathematiques || 0,
      histoireGeo: controleContinu.histoireGeo || 0,
      sciences: Math.round(((controleContinu.svt || 0) + (controleContinu.physique || 0)) / 2 * 10) / 10,
      oral: Math.round((controleContinu.francais || 0) * 10) / 10
    };
  }, [controleContinu, estimationMode, epreuves]);

  // Calcul de la moyenne du contrôle continu
  const moyenneControleContinu = useMemo(() => {
    const matieresObligatoires = [
      'francais', 'mathematiques', 'histoireGeo', 'lv1', 'lv2',
      'svt', 'physique', 'technologie', 'eps', 'artsPlastiques', 'educationMusicale'
    ];
    
    // Ajout section sportive si sélectionnée
    if (options.sectionSportive !== 'non') {
      matieresObligatoires.push('sectionSportive');
    }
    
    const somme = matieresObligatoires.reduce((acc, matiere) => {
      return acc + (controleContinu[matiere] || 0);
    }, 0);
    
    let moyenne = somme / matieresObligatoires.length;
    
    // Bonus Latin et Chorale (seulement points au-dessus de 10)
    if (options.latin && controleContinu.latin > 10) {
      moyenne += (controleContinu.latin - 10) * 0.1;
    }
    if (options.chorale && controleContinu.chorale > 10) {
      moyenne += (controleContinu.chorale - 10) * 0.1;
    }
    
    return Math.round(moyenne * 100) / 100;
  }, [controleContinu, options]);

  // Calcul de la moyenne des épreuves terminales
  const moyenneEpreuves = useMemo(() => {
    const grades = estimationMode ? estimatedGrades : epreuves;
    const somme = Object.values(grades).reduce((acc, note) => acc + (note || 0), 0);
    return Math.round((somme / 5) * 100) / 100;
  }, [estimatedGrades, epreuves, estimationMode]);

  // Calcul de la moyenne finale
  const moyenneFinale = useMemo(() => {
    return Math.round((moyenneControleContinu * 0.4 + moyenneEpreuves * 0.6) * 100) / 100;
  }, [moyenneControleContinu, moyenneEpreuves]);

  // Détermination du résultat et de la mention
  const resultat = useMemo(() => {
    if (moyenneFinale >= 18) return { status: 'Admis', mention: 'Très Bien avec Félicitations du Jury', color: 'text-purple-600', bgColor: 'bg-purple-50' };
    if (moyenneFinale >= 16) return { status: 'Admis', mention: 'Très Bien (TB)', color: 'text-indigo-600', bgColor: 'bg-indigo-50' };
    if (moyenneFinale >= 14) return { status: 'Admis', mention: 'Bien (B)', color: 'text-blue-600', bgColor: 'bg-blue-50' };
    if (moyenneFinale >= 12) return { status: 'Admis', mention: 'Assez Bien (AB)', color: 'text-green-600', bgColor: 'bg-green-50' };
    if (moyenneFinale >= 10) return { status: 'Admis', mention: 'Passable', color: 'text-green-600', bgColor: 'bg-green-50' };
    return { status: 'Non admis', mention: '', color: 'text-red-600', bgColor: 'bg-red-50' };
  }, [moyenneFinale]);

  const handleGradeChange = (section: 'controle' | 'epreuve', matiere: string, value: string) => {
    const numValue = parseFloat(value) || 0;
    if (numValue < 0 || numValue > 20) return;
    
    if (section === 'controle') {
      setControleContinu(prev => ({ ...prev, [matiere]: numValue }));
    } else {
      setEpreuves(prev => ({ ...prev, [matiere]: numValue }));
    }
  };

  const getMatieresList = () => {
    const base = [
      'francais', 'mathematiques', 'histoireGeo', 'lv1', 'lv2',
      'svt', 'physique', 'technologie', 'eps', 'artsPlastiques', 'educationMusicale'
    ];
    
    const optionals = [];
    if (options.latin) optionals.push('latin');
    if (options.chorale) optionals.push('chorale');
    if (options.sectionSportive !== 'non') optionals.push('sectionSportive');
    
    return { base, optionals };
  };

  const { base: matieresBase, optionals: matieresOptionnelles } = getMatieresList();

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-orange-50 to-red-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="relative">
              <GraduationCap className="h-12 w-12 text-indigo-600" />
              <Star className="h-4 w-4 text-yellow-500 absolute -top-1 -right-1" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Calcul du Score DNB
            </h1>
            <BookOpen className="h-10 w-10 text-green-600" />
          </div>
          <p className="text-gray-700 text-lg font-medium">🎓 Calculez votre résultat au Diplôme National du Brevet 📚</p>
        </div>

        {/* Options personnelles */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border-l-4 border-purple-500">
          <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
            <PenTool className="h-6 w-6 text-purple-500" />
            Informations personnelles
            <span className="text-lg">✏️</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.latin}
                  onChange={(e) => setOptions(prev => ({ ...prev, latin: e.target.checked }))}
                  className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-gray-700 font-medium">Latin</span>
              </label>
            </div>
            
            <div className="space-y-3">
              <label className="flex items-center space-x-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={options.chorale}
                  onChange={(e) => setOptions(prev => ({ ...prev, chorale: e.target.checked }))}
                  className="h-5 w-5 text-blue-600 rounded focus:ring-blue-500"
                />
                <span className="text-gray-700 font-medium">Chorale</span>
              </label>
            </div>
            
            <div className="space-y-3">
              <label className="block text-gray-700 font-medium mb-2">Section sportive</label>
              <select
                value={options.sectionSportive}
                onChange={(e) => setOptions(prev => ({ ...prev, sectionSportive: e.target.value as 'non' | 'foot' | 'badminton' }))}
                className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="non">Non</option>
                <option value="foot">Football</option>
                <option value="badminton">Badminton</option>
              </select>
            </div>
          </div>
        </div>

        {/* Mode d'estimation */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8 border-l-4 border-blue-500">
          <h3 className="text-xl font-semibold text-gray-800 mb-4">Mode de calcul des épreuves terminales</h3>
          <div className="space-y-3">
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="estimation"
                checked={estimationMode}
                onChange={() => setEstimationMode(true)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">Estimer les notes d'épreuves à partir des moyennes annuelles</span>
            </label>
            <label className="flex items-center space-x-3 cursor-pointer">
              <input
                type="radio"
                name="estimation"
                checked={!estimationMode}
                onChange={() => setEstimationMode(false)}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-gray-700">Saisir manuellement les notes d'épreuves</span>
            </label>
          </div>
        </div>

        {/* Deux colonnes principales */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Contrôle continu */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <BookOpen className="h-6 w-6 text-green-500" />
              Contrôle Continu (40%)
              <span className="text-lg">📖</span>
            </h2>
            
            <div className="space-y-4">
              <div className="border-b pb-4">
                <h3 className="text-lg font-medium text-gray-700 mb-3">Matières obligatoires</h3>
                <div className="grid gap-3">
                  {matieresBase.map((matiere) => (
                    <div key={matiere} className="flex items-center justify-between">
                      <label className="text-gray-600 flex-1">{matieresTitles[matiere]}</label>
                      <div className="flex items-center gap-2">
                        <input
                          type="number"
                          min="0"
                          max="20"
                          step="0.1"
                          value={controleContinu[matiere] || ''}
                          onChange={(e) => handleGradeChange('controle', matiere, e.target.value)}
                          className="w-20 p-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          placeholder="0"
                        />
                        <span className="text-gray-500">/20</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              
              {matieresOptionnelles.length > 0 && (
                <div>
                  <h3 className="text-lg font-medium text-gray-700 mb-3">Options</h3>
                  <div className="grid gap-3">
                    {matieresOptionnelles.map((matiere) => (
                      <div key={matiere} className="flex items-center justify-between">
                        <label className="text-gray-600 flex-1">
                          {matieresTitles[matiere]}
                          {(matiere === 'latin' || matiere === 'chorale') && (
                            <span className="text-xs text-blue-600 block">Bonus si &gt; 10/20</span>
                          )}
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            max="20"
                            step="0.1"
                            value={controleContinu[matiere] || ''}
                            onChange={(e) => handleGradeChange('controle', matiere, e.target.value)}
                            className="w-20 p-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            placeholder="0"
                          />
                          <span className="text-gray-500">/20</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Épreuves terminales */}
          <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6 flex items-center gap-2">
              <Award className="h-6 w-6 text-orange-500" />
              Épreuves Terminales (60%)
              <span className="text-lg">🏆</span>
            </h2>
            
            <div className="space-y-4">
              {Object.keys(epreuvesTitles).map((epreuve) => (
                <div key={epreuve} className="flex items-center justify-between">
                  <label className="text-gray-600 flex-1">
                    {epreuvesTitles[epreuve]}
                    <span className="text-xs text-orange-600 block">Coefficient 2</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min="0"
                      max="20"
                      step="0.1"
                      value={estimationMode ? estimatedGrades[epreuve] || '' : epreuves[epreuve] || ''}
                      onChange={(e) => !estimationMode && handleGradeChange('epreuve', epreuve, e.target.value)}
                      disabled={estimationMode}
                      className={`w-20 p-2 border border-gray-300 rounded-lg text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        estimationMode ? 'bg-gray-50 text-gray-500' : ''
                      }`}
                      placeholder="0"
                    />
                    <span className="text-gray-500">/20</span>
                  </div>
                </div>
              ))}
              
              {estimationMode && (
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-sm text-blue-700">
                    <strong>Mode estimation :</strong> Les notes d'épreuves sont calculées automatiquement à partir de vos moyennes annuelles.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Résultats */}
        <div className="bg-white rounded-xl shadow-lg p-8 border-l-4 border-indigo-500">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center flex items-center justify-center gap-3">
            <Trophy className="h-8 w-8 text-yellow-500" />
            Résultats
            <span className="text-2xl">🎯</span>
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="text-center p-6 bg-green-50 rounded-xl border-2 border-green-200 hover:border-green-300 transition-colors">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Contrôle Continu</h3>
              <p className="text-3xl font-bold text-green-600">📚 {moyenneControleContinu.toFixed(2)}/20</p>
              <p className="text-sm text-gray-600 mt-1">40% du total</p>
            </div>
            
            <div className="text-center p-6 bg-orange-50 rounded-xl border-2 border-orange-200 hover:border-orange-300 transition-colors">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Épreuves Terminales</h3>
              <p className="text-3xl font-bold text-orange-600">🏆 {moyenneEpreuves.toFixed(2)}/20</p>
              <p className="text-sm text-gray-600 mt-1">60% du total</p>
            </div>
            
            <div className="text-center p-6 bg-blue-50 rounded-xl border-2 border-blue-200 hover:border-blue-300 transition-colors">
              <h3 className="text-lg font-semibold text-gray-700 mb-2">Moyenne Finale</h3>
              <p className="text-4xl font-bold text-blue-600">🎯 {moyenneFinale.toFixed(2)}/20</p>
            </div>
          </div>
          
          {/* Barre de progression avec repères */}
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-gray-800 mb-4 text-center flex items-center justify-center gap-2">
              <Target className="h-6 w-6 text-indigo-600" />
              Progression vers le diplôme
            </h3>
            
            <div className="relative">
              {/* Barre de progression principale */}
              <div className="w-full h-8 bg-gray-200 rounded-full overflow-hidden shadow-inner">
                <div 
                  className={`h-full transition-all duration-1000 ease-out ${
                    moyenneFinale >= 18 ? 'bg-gradient-to-r from-purple-500 to-pink-500' :
                    moyenneFinale >= 16 ? 'bg-gradient-to-r from-indigo-500 to-purple-500' :
                    moyenneFinale >= 14 ? 'bg-gradient-to-r from-blue-500 to-indigo-500' :
                    moyenneFinale >= 12 ? 'bg-gradient-to-r from-green-500 to-blue-500' :
                    moyenneFinale >= 10 ? 'bg-gradient-to-r from-yellow-500 to-green-500' :
                    'bg-gradient-to-r from-red-400 to-orange-400'
                  }`}
                  style={{ width: `${Math.min((moyenneFinale / 20) * 100, 100)}%` }}
                />
              </div>
              
              {/* Repères des mentions */}
              <div className="absolute top-0 w-full h-8 pointer-events-none">
                {/* Repère 12/20 - Assez Bien */}
                <div className="absolute top-0 h-8 w-0.5 bg-green-600" style={{ left: '60%' }}>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-green-600 whitespace-nowrap">
                    12 👍
                  </div>
                </div>
                
                {/* Repère 14/20 - Bien */}
                <div className="absolute top-0 h-8 w-0.5 bg-blue-600" style={{ left: '70%' }}>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-blue-600 whitespace-nowrap">
                    14 🎉
                  </div>
                </div>
                
                {/* Repère 16/20 - Très Bien */}
                <div className="absolute top-0 h-8 w-0.5 bg-indigo-600" style={{ left: '80%' }}>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-indigo-600 whitespace-nowrap">
                    16 🏆
                  </div>
                </div>
                
                {/* Repère 18/20 - Félicitations */}
                <div className="absolute top-0 h-8 w-0.5 bg-purple-600" style={{ left: '90%' }}>
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs font-medium text-purple-600 whitespace-nowrap">
                    18 🌟
                  </div>
                </div>
              </div>
              
              {/* Affichage de la mention actuelle sur la barre */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="bg-white bg-opacity-90 px-3 py-1 rounded-full shadow-lg border-2 border-gray-300">
                  <span className={`font-bold text-sm ${resultat.color} flex items-center gap-1`}>
                    <span className="text-lg">
                      {moyenneFinale >= 18 ? '🌟' :
                       moyenneFinale >= 16 ? '🏆' :
                       moyenneFinale >= 14 ? '🎉' :
                       moyenneFinale >= 12 ? '👍' :
                       moyenneFinale >= 10 ? '📝' : '❌'}
                    </span>
                    {moyenneFinale >= 18 ? 'Félicitations' :
                     moyenneFinale >= 16 ? 'Très Bien' :
                     moyenneFinale >= 14 ? 'Bien' :
                     moyenneFinale >= 12 ? 'Assez Bien' :
                     moyenneFinale >= 10 ? 'Admis' : 'Non admis'}
                  </span>
                </div>
              </div>
              
              {/* Indicateur de position actuelle */}
              <div 
                className="absolute top-0 h-8 w-1 bg-white shadow-lg rounded-full transform -translate-x-1/2 transition-all duration-1000 ease-out"
                style={{ left: `${Math.min((moyenneFinale / 20) * 100, 100)}%` }}
              >
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                  <div className="w-3 h-3 bg-white rounded-full shadow-lg border-2 border-gray-400"></div>
                </div>
              </div>
            </div>
            
            {/* Cadres de mentions sur la barre */}
            <div className="mt-6 relative">
              {/* Cadre Non admis */}
              <div className="absolute top-0 left-0 transform -translate-y-12" style={{ left: '25%', transform: 'translateX(-50%) translateY(-3rem)' }}>
                <div className="text-center p-2 bg-red-50 rounded-lg shadow-md border border-red-200">
                  <div className="font-semibold text-red-600 text-xs">❌ Non admis</div>
                  <div className="text-gray-600 text-xs">&lt; 10</div>
                </div>
              </div>
              
              {/* Cadre Assez Bien */}
              <div className="absolute top-0 transform -translate-y-12" style={{ left: '60%', transform: 'translateX(-50%) translateY(-3rem)' }}>
                <div className="text-center p-2 bg-green-50 rounded-lg shadow-md border border-green-200">
                  <div className="font-semibold text-green-600 text-xs">👍 Assez Bien</div>
                  <div className="text-gray-600 text-xs">≥ 12</div>
                </div>
              </div>
              
              {/* Cadre Bien */}
              <div className="absolute top-0 transform -translate-y-12" style={{ left: '70%', transform: 'translateX(-50%) translateY(-3rem)' }}>
                <div className="text-center p-2 bg-blue-50 rounded-lg shadow-md border border-blue-200">
                  <div className="font-semibold text-blue-600 text-xs">🎉 Bien</div>
                  <div className="text-gray-600 text-xs">≥ 14</div>
                </div>
              </div>
              
              {/* Cadre Très Bien */}
              <div className="absolute top-0 transform -translate-y-12" style={{ left: '80%', transform: 'translateX(-50%) translateY(-3rem)' }}>
                <div className="text-center p-2 bg-indigo-50 rounded-lg shadow-md border border-indigo-200">
                  <div className="font-semibold text-indigo-600 text-xs">🏆 Très Bien</div>
                  <div className="text-gray-600 text-xs">≥ 16</div>
                </div>
              </div>
              
              {/* Cadre Félicitations */}
              <div className="absolute top-0 transform -translate-y-12" style={{ left: '90%', transform: 'translateX(-50%) translateY(-3rem)' }}>
                <div className="text-center p-2 bg-purple-50 rounded-lg shadow-md border border-purple-200">
                  <div className="font-semibold text-purple-600 text-xs">🌟 Félicitations</div>
                  <div className="text-gray-600 text-xs">≥ 18</div>
                </div>
              </div>
            </div>
          </div>
          
          {/* Résultat final */}
          <div className={`text-center p-6 rounded-xl ${resultat.bgColor} border-2 ${
            moyenneFinale >= 18 ? 'border-purple-300' :
            moyenneFinale >= 16 ? 'border-indigo-300' :
            moyenneFinale >= 14 ? 'border-blue-300' :
            moyenneFinale >= 12 ? 'border-green-300' :
            moyenneFinale >= 10 ? 'border-yellow-300' :
            'border-red-300'
          }`}>
            <h3 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
              <span className={resultat.color}>{resultat.status}</span>
              <span className="text-2xl">
                {moyenneFinale >= 18 ? '🌟' :
                 moyenneFinale >= 16 ? '🏆' :
                 moyenneFinale >= 14 ? '🎉' :
                 moyenneFinale >= 12 ? '👍' :
                 moyenneFinale >= 10 ? '📝' : '❌'}
              </span>
            </h3>
            {resultat.mention && (
              <p className={`text-xl font-semibold ${resultat.color} mb-4`}>
                {resultat.mention}
              </p>
            )}
            
            <div className="mt-4 text-sm text-gray-600 bg-gray-50 p-4 rounded-lg">
              <p><strong>Formule :</strong> (Contrôle Continu × 0,4) + (Épreuves × 0,6)</p>
              <p><strong>Calcul :</strong> ({moyenneControleContinu.toFixed(2)} × 0,4) + ({moyenneEpreuves.toFixed(2)} × 0,6) = {moyenneFinale.toFixed(2)}</p>
            </div>
          </div>
        </div>
        
        {/* Footer */}
        <footer className="mt-12 text-center py-6 border-t border-gray-200 bg-white bg-opacity-50 rounded-lg">
          <div className="flex items-center justify-center gap-2 text-gray-600">
            <GraduationCap className="h-5 w-5 text-indigo-600" />
            <span className="font-semibold">Collège Jean Jaurès - Aire sur la Lys</span>
          </div>
          <p className="text-sm text-gray-500 mt-2">
            Créé par <span className="font-medium text-indigo-600">R. ALBA</span> avec l'aide de 
            <span className="font-medium text-orange-600 ml-1">Bolt.new</span>
          </p>
        </footer>
      </div>
    </div>
  );
}

export default App;