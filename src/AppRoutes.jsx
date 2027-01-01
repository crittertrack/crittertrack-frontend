import React, { Suspense, lazy } from 'react';
import { Route, Routes, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { isMorningstar } from './utils/website-detection';
import i18n from './i18n';

// Lazy-loaded views  each page is only downloaded when first visited
const AnimalList = lazy(() => import('./components/AnimalList'));
const DonationView = lazy(() => import('./components/Donation/DonationView'));
const SupportersPage = lazy(() => import('./components/Donation/SupportersPage'));
const Marketplace = lazy(() => import('./components/Marketplace'));
const ProfileView = lazy(() => import('./components/Profile/ProfileView'));
const LiteProfileSettings = lazy(() => import('./components/Profile/LiteProfileSettings'));
const CommunityPage = lazy(() => import('./components/Community/CommunityPage'));
const CommunityFavoritesPage = lazy(() => import('./components/Community/CommunityFavoritesPage'));
const CommunityNewsPage = lazy(() => import('./components/Community/CommunityNewsPage'));
const CommunityBreedersPage = lazy(() => import('./components/Community/CommunityBreedersPage'));
const BreederDirectory = lazy(() => import('./components/PublicProfile/BreederDirectory'));
const LittersOverviewPage = lazy(() => import('./components/Litter/OverviewPage'));
const LitterDetailsPage = lazy(() => import('./components/Litter/DetailsPage'));
const LitterEditorPage = lazy(() => import('./components/Litter/EditorPage'));
const CalendarPage = lazy(() => import('./components/CalendarPage'));
const ContractsPage = lazy(() => import('./components/tools/ContractsPage'));
const SharedAnimalsPage = lazy(() => import('./components/tools/SharedAnimalsPage'));
const LineReportPage = lazy(() => import('./components/tools/LineReportPage'));
const SittersPage = lazy(() => import('./components/tools/SittersPage'));
const EnclosureCarePage = lazy(() => import('./components/EnclosureCarePage'));
const ShowsPage = lazy(() => import('./components/Shows/ShowsPage'));
const ShowEditorPage = lazy(() => import('./components/Shows/ShowEditorPage'));
const BudgetingTab = lazy(() => import('./components/BudgetingTab'));
const GeneticsCalculator = lazy(() => import('./components/GeneticsCalculator'));
const SpeciesSelector = lazy(() => import('./components/Modals/SpeciesModals').then(m => ({ default: m.SpeciesSelector })));
const SpeciesManager = lazy(() => import('./components/Modals/SpeciesModals').then(m => ({ default: m.SpeciesManager })));
const AnimalForm = lazy(() => import('./components/AnimalForm'));
const BulkAnimalCreatePage = lazy(() => import('./components/AnimalForm/BulkAnimalCreatePage'));

const HelpCenterPage = lazy(() => import('./components/tools/HelpCenterPage'));
const ResourcesPage = lazy(() => import('./components/tools/ResourcesPage'));
const SuppliesPage = lazy(() => import('./components/SuppliesPage'));
const ReservationsPage = lazy(() => import('./components/ReservationsPage'));

const LiteNotificationsPage = lazy(() => import('./components/Notifications/LiteNotificationsPage'));
const PairingIdeasPage = lazy(() => import('./components/Litter/PairingIdeasPage'));
const COICalculatorPage = lazy(() => import('./components/tools/COICalculatorPage'));
const TargetOutcomePage = lazy(() => import('./components/tools/TargetOutcomePage'));
const FamilyTreePage = lazy(() => import('./components/tools/FamilyTreePage'));
const LineageFinderPage = lazy(() => import('./components/tools/LineageFinderPage'));
const ReportPage = lazy(() => import('./components/ReportPage'));
const HomePage = lazy(() => import('./components/pages/home/HomePage'));

// Mousery Morningstar public home pages (lazy-loaded)
const AboutMePage = lazy(() => import('./components/pages/home/AboutMe'));

const AdoptionProcessPage = lazy(() => import('./components/pages/home/AdoptionProcess'));
const BreedingObjectivesPage = lazy(() => import('./components/pages/home/BreedingObjectives'));
const BreedingLinesPage = lazy(() => import('./components/pages/home/BreedingLines'));
const BreedingMalesPage = lazy(() => import('./components/pages/home/BreedingMales'));
const BreedingFemalesPage = lazy(() => import('./components/pages/home/BreedingFemales'));
const PlannedLittersPage = lazy(() => import('./components/pages/home/PlannedLitters'));
const MatedLittersPage = lazy(() => import('./components/pages/home/MatedLitters'));
const BornLittersPage = lazy(() => import('./components/pages/home/BornLitters'));
const PastLittersPage = lazy(() => import('./components/pages/home/PastLitters'));
const ReadyForAdoptionPage = lazy(() => import('./components/pages/home/ReadyForAdoption'));
const AvailableForReservationPage = lazy(() => import('./components/pages/home/AvailableForReservation'));
const CareGuidelinesPage = lazy(() => import('./components/pages/home/CareGuidelines'));
const AdoptionPoliciesPage = lazy(() => import('./components/pages/home/AdoptionPolicies'));
const FAQPage = lazy(() => import('./components/pages/home/FAQ'));
const IntroducingMice = lazy(() => import('./components/pages/home/IntroducingMice'));
const SummaryBreedingPage = lazy(() => import('./components/pages/home/SummaryGuide'));

// Morningstar public home pages (lazy-loaded) — hostname gated in the routes below
const ExperienceAndMentorshipPage = lazy(() => import('./components/pages/ExperienceAndMentorship'));
const SpaceHousingAndEquipmentPage = lazy(() => import('./components/pages/SpaceHousingAndEquipment'));
const GeneticsAndInheritancePage = lazy(() => import('./components/pages/GeneticsAndInheritance'));
const SelectingBreedingMicePage = lazy(() => import('./components/pages/SelectingBreedingMice'));
const HealthVeterinaryCareAndWelfarePage = lazy(() => import('./components/pages/HealthVeterinaryCareAndWelfare'));
const QuarantineBiosecurityPage = lazy(() => import('./components/pages/QuarantineBiosecurity'));
const PregnancyBirthAndLitterCarePage = lazy(() => import('./components/pages/PregnancyBirthAndLitterCare'));
const FinancesAndBudgetingPage = lazy(() => import('./components/pages/FinancesAndBudgeting'));
const OffspringSurplusMalesAndPlacementPage = lazy(() => import('./components/pages/OffspringSurplusMalesAndPlacement'));
const RecordsTimeAndLongTermCommitmentPage = lazy(() => import('./components/pages/RecordsTimeAndLongTermCommitment'));


// New Contact pages for refactor
const ContactsListPage = lazy(() => import('./components/Contacts/ContactsListPage'));
const ContactDetailPage = lazy(() => import('./components/Contacts/ContactDetailPage'));
const ContactOverview = lazy(() => import('./components/Contacts/Overview'));
const ContactOwnedAnimals = lazy(() => import('./components/Contacts/OwnedAnimals'));
const ContactBredAnimals = lazy(() => import('./components/Contacts/BredAnimals'));
const AddContactPage = lazy(() => import('./components/Contacts/AddContactPage'));
const EditContactPage = lazy(() => import('./components/Contacts/EditContactPage'));

const PageLoader = () => (
    <div className="w-full flex items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary"></div>
    </div>
);

// Catches errors thrown while rendering/lazy-loading a route (e.g. a page component
// failing to download after a new deployment shipped a fresh chunk hash). Without this,
// a failed chunk load throws uncaught and the page just hangs/stays blank forever 
// the user has to know to manually refresh. Most of these errors are a stale cached
// bundle referencing an old chunk that no longer exists on the server, so we try one
// automatic reload first (guarded by sessionStorage so we don't reload-loop), then fall
// back to a friendly retry screen for anything else.
class RouteErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Route failed to load:', error, errorInfo);

        const isChunkLoadError = /Loading chunk|dynamically imported module|ChunkLoadError/i.test(
            `${error?.name || ''} ${error?.message || ''}`
        );

        // Guard by timestamp rather than a one-time flag, so a *new* chunk error later in the
        // same session (e.g. another deploy went out while the tab was still open) can still
        // trigger one more automatic reload, while back-to-back failures within a few seconds
        // don't cause a reload loop.
        const lastAttempt = Number(sessionStorage.getItem('ct_chunk_reload_attempted') || 0);
        if (isChunkLoadError && Date.now() - lastAttempt > 10000) {
            sessionStorage.setItem('ct_chunk_reload_attempted', String(Date.now()));
            window.location.reload();
        }
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="w-full flex flex-col items-center justify-center py-24 px-4 text-center gap-3">
                    <p className="text-gray-700 dark:text-dark-text font-semibold">{i18n.t('appRoutes.pageLoadFailed')}</p>
                    <p className="text-sm text-gray-500 dark:text-dark-text-muted max-w-sm">
                        {i18n.t('appRoutes.appUpdateReload')}
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="px-4 py-2 bg-primary dark:bg-dark-primary text-black rounded-lg font-semibold hover:bg-primary-dark transition"
                    >
                        {i18n.t('appRoutes.reloadPage')}
                    </button>
                </div>
            );
        }
        return this.props.children;
    }
}

/**
 * AppRoutes Component
 * Centralizes all route definitions (21 routes) previously scattered in app.jsx
 * 
 * Props:
 * - authToken, userProfile, fetchUserProfile
 * - showModalMessage, navigate
 * - All state setters and handlers from app.jsx hooks
 */
export function AppRoutes({
  // Auth
  authToken,
  userProfile,
  setUserProfile,
  fetchUserProfile,
  showModalMessage,
  handleLogout,
  
  // Modals
  modals,
  setShowMessages,
  setSelectedConversation,
  setBudgetModalOpen,
  
  // Animal Management
  myAnimalsForCalculator,
  cachedLitters,
  setCachedLitters,
  litterCacheTimestamp,
  setLitterCacheTimestamp,
  animalToView,
  animalToEdit,
  handleViewAnimal,
  handleEditAnimal,
  handleSaveAnimal,
  handleDeleteAnimal,
  handleBackFromAnimal,
  handleCloseAllAnimals,
  handleArchiveAnimal,
  privateAnimalInitialTab,
  privateBetaView,
  editReturnPathRef,
  
  // UI State
  showArchiveScreen,
  setShowArchiveScreen,
  archivedAnimals,
  setArchivedAnimals,
  soldTransferredAnimals,
  setSoldTransferredAnimals,
  archiveLoading,
  setArchiveLoading,
  
  // Breeding Lines
  breedingLineDefs,
  animalBreedingLines,
  setAnimalBreedingLines,
  saveBreedingLineDefs,
  locations,
  fetchLocations,
  toggleAnimalBreedingLine,
  BL_PRESETS_APP,
  generalTasksState,
  
  // Transfer
  preSelectedTransferAnimal,
  preSelectedTransactionType,
  setPreSelectedTransferAnimal,
  setPreSelectedTransactionType,
  setTransferAnimal,
  setShowTransferModal,
  handleOpenBulkTransferWithAnimals,
  
  // Species Management
  speciesToAdd,
  setSpeciesToAdd,
  speciesOptions,
  setSpeciesOptions,
  speciesSearchTerm,
  setSpeciesSearchTerm,
  speciesCategoryFilter,
  setSpeciesCategoryFilter,
  
  // Image Viewing
  setShowImageModal,
  setEnlargedImageUrl,
  
  // Transfer Modal
  showTransferModal,
  transferAnimal,
  
  // UI Components
  X,
  Search,
  Loader2,
  LoadingSpinner,
  PlusCircle,
  ArrowLeft,
  Save,
  Trash2,
  RotateCcw,
  
  // Constants
  GENDER_OPTIONS,
  STATUS_OPTIONS,
  
  // Components
  AnimalImageUpload,
  
  // API
  API_BASE_URL
}) {
  const navigate = useNavigate();
  const { search } = useLocation();
  // The address in the QR code of an enclosure.
  const scannedEnclosureId = new URLSearchParams(search).get('open');

  const handleViewPublicAnimal = (animal) => {
    handleViewAnimal(animal);
  };

  const handleStartConversation = (conversationData) => {
    setSelectedConversation(conversationData);
    setShowMessages(true);
  };

  // Shared props for the litter editor / details pages (canonical /litters/* routes and the
  // legacy /litter/* aliases render the same components).
  const litterPageProps = {
    authToken,
    API_BASE_URL,
    userProfile,
    setUserProfile,
    showModalMessage,
    onViewAnimal: handleViewAnimal,
    handleViewAnimal,
    handleEditAnimal,
    speciesOptions,
    breedingLineDefs,
    animalBreedingLines,
  };

  return (
    <RouteErrorBoundary>
    <Suspense fallback={<PageLoader />}>
    <Routes>
      {/* Home / List */}
      <Route path="/" element={
        <AnimalList 
          authToken={authToken}
          userProfile={userProfile}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage} 
          onEditAnimal={handleEditAnimal} 
          onViewAnimal={handleViewAnimal}
          navigate={navigate}
          showArchiveScreen={showArchiveScreen}
          setShowArchiveScreen={setShowArchiveScreen}
          archivedAnimals={archivedAnimals}
          setArchivedAnimals={setArchivedAnimals}
          soldTransferredAnimals={soldTransferredAnimals}
          setSoldTransferredAnimals={setSoldTransferredAnimals}
          archiveLoading={archiveLoading}
          setArchiveLoading={setArchiveLoading}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
          speciesOptions={speciesOptions}
          locations={locations}
          fetchLocations={fetchLocations}
          generalTasksState={generalTasksState}
          onBulkTransferSelected={handleOpenBulkTransferWithAnimals}
        />
      } />
      
      {/* List Route (duplicate) */}
      <Route path="/list" element={
        <AnimalList 
          authToken={authToken}
          userProfile={userProfile}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage} 
          onEditAnimal={handleEditAnimal} 
          onViewAnimal={handleViewAnimal}
          navigate={navigate}
          showArchiveScreen={showArchiveScreen}
          setShowArchiveScreen={setShowArchiveScreen}
          archivedAnimals={archivedAnimals}
          setArchivedAnimals={setArchivedAnimals}
          soldTransferredAnimals={soldTransferredAnimals}
          setSoldTransferredAnimals={setSoldTransferredAnimals}
          archiveLoading={archiveLoading}
          setArchiveLoading={setArchiveLoading}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
          speciesOptions={speciesOptions}
          locations={locations}
          fetchLocations={fetchLocations}
          generalTasksState={generalTasksState}
          onBulkTransferSelected={handleOpenBulkTransferWithAnimals}
        />
      } />

      {/* Collections / Enclosures  standalone routes for Lite mode's bottom nav (same
          AnimalList component/tabs, just deep-linked straight to that internal tab). */}
      <Route path="/collections" element={
        <AnimalList 
          authToken={authToken}
          userProfile={userProfile}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage} 
          onEditAnimal={handleEditAnimal} 
          onViewAnimal={handleViewAnimal}
          navigate={navigate}
          showArchiveScreen={showArchiveScreen}
          setShowArchiveScreen={setShowArchiveScreen}
          archivedAnimals={archivedAnimals}
          setArchivedAnimals={setArchivedAnimals}
          soldTransferredAnimals={soldTransferredAnimals}
          setSoldTransferredAnimals={setSoldTransferredAnimals}
          archiveLoading={archiveLoading}
          setArchiveLoading={setArchiveLoading}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
          speciesOptions={speciesOptions}
          locations={locations}
          fetchLocations={fetchLocations}
          generalTasksState={generalTasksState}
          onBulkTransferSelected={handleOpenBulkTransferWithAnimals}
          initialAnimalView="collections"
        />
      } />
      <Route path="/enclosures" element={scannedEnclosureId ? <EnclosureCarePage key={scannedEnclosureId} enclosureId={scannedEnclosureId} /> :
        <AnimalList 
          authToken={authToken}
          userProfile={userProfile}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage} 
          onEditAnimal={handleEditAnimal} 
          onViewAnimal={handleViewAnimal}
          navigate={navigate}
          showArchiveScreen={showArchiveScreen}
          setShowArchiveScreen={setShowArchiveScreen}
          archivedAnimals={archivedAnimals}
          setArchivedAnimals={setArchivedAnimals}
          soldTransferredAnimals={soldTransferredAnimals}
          setSoldTransferredAnimals={setSoldTransferredAnimals}
          archiveLoading={archiveLoading}
          setArchiveLoading={setArchiveLoading}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
          speciesOptions={speciesOptions}
          locations={locations}
          fetchLocations={fetchLocations}
          generalTasksState={generalTasksState}
          onBulkTransferSelected={handleOpenBulkTransferWithAnimals}
          initialAnimalView="enclosures"
        />
      } />

      {/* Donation */}
      <Route path="/donation" element={<DonationView onBack={() => navigate('/')} authToken={authToken} userProfile={userProfile} />} />

      {/* Supporters credits list */}
      <Route path="/supporters" element={<SupportersPage />} />

      {/* Marketplace */}
      <Route path="/marketplace" element={
        <Marketplace 
          authToken={authToken}
          userProfile={userProfile}
          showModalMessage={showModalMessage}
          onViewAnimal={(animal) => {
            navigate(`/animal/${animal.id_public}`);
          }}
          onViewProfile={(userId) => {
            navigate(`/user/${userId}`);
          }}
          onStartConversation={handleStartConversation}
        />
      } />

      {/* Profile */}
      <Route path="/settings/*" element={
        <ProfileView 
          userProfile={userProfile} 
          showModalMessage={showModalMessage} 
          fetchUserProfile={fetchUserProfile} 
          authToken={authToken} 
          onLogout={() => handleLogout()}
          onProfileUpdated={(updatedUser) => {
            if (updatedUser && setUserProfile) {
              setUserProfile(updatedUser);
            }
            fetchUserProfile(authToken);
          }} 
          breedingLineDefs={breedingLineDefs} 
          animalBreedingLines={animalBreedingLines} 
          setAnimalBreedingLines={setAnimalBreedingLines} 
          saveBreedingLineDefs={saveBreedingLineDefs} 
          toggleAnimalBreedingLine={toggleAnimalBreedingLine} 
          BL_PRESETS_APP={BL_PRESETS_APP} 
        />
      } />

      {/* Lite mode's own trimmed settings page  avatar-click destination there instead of /settings */}
      <Route path="/lite-settings" element={
        <LiteProfileSettings
          userProfile={userProfile}
          authToken={authToken}
          showModalMessage={showModalMessage}
          handleLogout={handleLogout}
          onProfileUpdated={(updatedUser) => {
            if (updatedUser && setUserProfile) {
              setUserProfile(updatedUser);
            }
            fetchUserProfile(authToken);
          }}
        />
      } />

      {/* Contacts */}
      <Route path="/contacts" element={
        <ContactsListPage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          showModalMessage={showModalMessage}
        />
      } />
      <Route path="/contacts/:contactId" element={
        <ContactDetailPage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          showModalMessage={showModalMessage}
        />
      }>
        <Route index element={<Navigate to="overview" replace />} />
        <Route path="overview" element={<ContactOverview />} />
        <Route path="owned" element={<ContactOwnedAnimals />} />
        <Route path="bred" element={<ContactBredAnimals />} />
      </Route>
      <Route path="/contacts/new" element={
        <AddContactPage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          showModalMessage={showModalMessage}
          userProfile={userProfile}
        />
      } />
      <Route path="/contacts/:contactId/edit" element={
        <EditContactPage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          showModalMessage={showModalMessage}
          userProfile={userProfile}
        />
      } />

      {/* Community */}
      <Route path="/community" element={
        <CommunityPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          userProfile={userProfile}
        />
      } />

      <Route path="/community/favorites" element={<CommunityFavoritesPage authToken={authToken} API_BASE_URL={API_BASE_URL} />} />
      <Route path="/community/news" element={<CommunityNewsPage authToken={authToken} API_BASE_URL={API_BASE_URL} />} />
      <Route path="/community/breeders" element={<CommunityBreedersPage authToken={authToken} API_BASE_URL={API_BASE_URL} />} />

      {/* Litters — Overview */}
      <Route path="/litters" element={
        <LittersOverviewPage
          key="litters-route"
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
          showModalMessage={showModalMessage}
          onViewAnimal={handleViewAnimal}
          handleViewAnimal={handleViewAnimal}
          handleEditAnimal={handleEditAnimal}
          speciesOptions={speciesOptions}
          cachedLitters={cachedLitters}
          setCachedLitters={setCachedLitters}
          litterCacheTimestamp={litterCacheTimestamp}
          setLitterCacheTimestamp={setLitterCacheTimestamp}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
        />
      } />

      {/* Litters — canonical routes. Static segments (new) outrank :ctlId in React Router, and the
          legacy /litter/* paths below stay registered as aliases so old links/bookmarks keep working. */}
      <Route path="/litters/new" element={<LitterEditorPage {...litterPageProps} />} />
      <Route path="/litters/ideas" element={<PairingIdeasPage {...litterPageProps} />} />
      <Route path="/litters/:ctlId/edit" element={<LitterEditorPage {...litterPageProps} />} />
      <Route path="/litters/:ctlId" element={<LitterDetailsPage {...litterPageProps} />} />

      {/* Litter — Create / Edit (shared full-page editor) */}
      <Route path="/litter/edit" element={
        <LitterEditorPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
          showModalMessage={showModalMessage}
          onViewAnimal={handleViewAnimal}
          speciesOptions={speciesOptions}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
        />
      } />
      <Route path="/litter/edit/:litterId" element={
        <LitterEditorPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
          showModalMessage={showModalMessage}
          onViewAnimal={handleViewAnimal}
          speciesOptions={speciesOptions}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
        />
      } />

      {/* Litter — Details (full read-oriented breeding record) */}
      <Route path="/litter/:ctilid" element={
        <LitterDetailsPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          userProfile={userProfile}
          setUserProfile={setUserProfile}
          showModalMessage={showModalMessage}
          onViewAnimal={handleViewAnimal}
          speciesOptions={speciesOptions}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
        />
      } />

      {/* Calendar  standalone calendar page */}
      <Route path="/calendar" element={
        <CalendarPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          userProfile={userProfile}
          showModalMessage={showModalMessage}
        />
      } />

      {/* Budget */}
      <Route path="/budget" element={
        <BudgetingTab
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage}
          preSelectedAnimal={preSelectedTransferAnimal}
          preSelectedType={preSelectedTransactionType}
          onAddModalOpen={() => setBudgetModalOpen(true)}
        />
      } />

      {/* Supplies */}
      <Route path="/supplies" element={
        <SuppliesPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage}
        />
      } />

      {/* Reservations (Finance: animals + waitlist) */}
      <Route path="/reservations" element={
        <ReservationsPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          showModalMessage={showModalMessage}
          onViewAnimal={handleViewAnimal}
        />
      } />

      {/* Notifications quick-actions page (Lite web's equivalent of crittertrack-lite's bell page) */}
      <Route path="/notifications" element={
        <LiteNotificationsPage
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
          navigate={navigate}
          onViewAnimal={handleViewAnimal}
        />
      } />

      {/* Genetics Calculator */}
      <Route path="/calculator" element={
        <GeneticsCalculator
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          myAnimals={myAnimalsForCalculator}
          userRole={userProfile?.role}
        />
      } />

      {/* COI Calculator */}
      <Route path="/shows" element={<ShowsPage />} />
      <Route path="/shows/new" element={<ShowEditorPage showModalMessage={showModalMessage} onViewAnimal={handleViewAnimal} />} />
      <Route path="/shows/:id" element={<ShowEditorPage showModalMessage={showModalMessage} onViewAnimal={handleViewAnimal} />} />

      <Route path="/coi" element={
        <COICalculatorPage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          myAnimals={myAnimalsForCalculator}
          userProfile={userProfile}
          breedingLineDefs={breedingLineDefs}
          animalBreedingLines={animalBreedingLines}
          onViewAnimal={handleViewAnimal}
        />
      } />

      {/* Target Outcome Calculator */}
      <Route path="/target" element={
        <TargetOutcomePage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          myAnimals={myAnimalsForCalculator}
          userProfile={userProfile}
          // Pass species data for trait selection
          speciesOptions={speciesOptions || []}
        />
      } />

      {/* Select Species */}
      <Route path="/select-species" element={
        <SpeciesSelector 
          speciesOptions={speciesOptions} 
          onSelectSpecies={(species) => { 
            setSpeciesToAdd(species); 
            navigate('/add-animal'); 
          }} 
          onManageSpecies={() => navigate('/manage-species')}
          searchTerm={speciesSearchTerm}
          setSearchTerm={setSpeciesSearchTerm}
          categoryFilter={speciesCategoryFilter}
          setCategoryFilter={setSpeciesCategoryFilter}
        />
      } />

      {/* Manage Species */}
      <Route path="/manage-species" element={
        <SpeciesManager 
          speciesOptions={speciesOptions} 
          setSpeciesOptions={setSpeciesOptions} 
          onCancel={() => navigate('/select-species')}
          showModalMessage={showModalMessage}
          authToken={authToken}
          API_BASE_URL={API_BASE_URL}
        />
      } />

      {/* Add Animal */}
      <Route path="/add-animal" element={
        !speciesToAdd ? (
          <SpeciesSelector
            speciesOptions={speciesOptions}
            onSelectSpecies={(species) => {
              setSpeciesToAdd(species);
              navigate('/add-animal');
            }}
            onManageSpecies={() => navigate('/manage-species')}
            searchTerm={speciesSearchTerm}
            setSearchTerm={setSpeciesSearchTerm}
            categoryFilter={speciesCategoryFilter}
            setCategoryFilter={setSpeciesCategoryFilter}
          />
        ) : (
          <AnimalForm
            formTitle={i18n.t('audit.animalForm.addNew', { species: speciesToAdd })}
            animalToEdit={null}
            species={speciesToAdd}
            onSave={handleSaveAnimal}
            onCancel={() => { navigate('/'); setSpeciesToAdd(null); }}
            onDelete={null}
            authToken={authToken}
            showModalMessage={showModalMessage}
            API_BASE_URL={API_BASE_URL}
            userProfile={userProfile}
            X={X}
            Search={Search}
            Loader2={Loader2}
            LoadingSpinner={LoadingSpinner}
            PlusCircle={PlusCircle}
            ArrowLeft={ArrowLeft}
            Save={Save}
            Trash2={Trash2}
            RotateCcw={RotateCcw}
            GENDER_OPTIONS={GENDER_OPTIONS}
            STATUS_OPTIONS={STATUS_OPTIONS}
            AnimalImageUpload={AnimalImageUpload}
            onHiddenSectionsUpdate={(updatedSpecies, data) => {
              if (!setUserProfile) return;
              setUserProfile(prev => prev ? ({
                ...prev,
                uiPreferences: {
                  ...prev.uiPreferences,
                  hiddenFormSections: { ...(prev.uiPreferences?.hiddenFormSections || {}), [updatedSpecies]: data }
                }
              }) : prev);
            }}
          />
        )
      } />

       {/* Add Animals */}
       <Route path="/add-animals" element={
         !speciesToAdd ? (
           <SpeciesSelector
             speciesOptions={speciesOptions}
             onSelectSpecies={(species) => {
               setSpeciesToAdd(species);
               navigate('/add-animals');
             }}
             onManageSpecies={() => navigate('/manage-species')}
             searchTerm={speciesSearchTerm}
             setSearchTerm={setSpeciesSearchTerm}
             categoryFilter={speciesCategoryFilter}
             setCategoryFilter={setSpeciesCategoryFilter}
           />
         ) : (
           <BulkAnimalCreatePage
             species={speciesToAdd}
             onClose={() => { setSpeciesToAdd(null); navigate('/'); }}
           />
         )
       } />


      {/* Help Center; keep the old path available for existing bookmarks and contextual links. */}
      <Route path="/help" element={<HelpCenterPage speciesOptions={speciesOptions} showModalMessage={showModalMessage} />} />
      <Route path="/tutorials" element={<HelpCenterPage speciesOptions={speciesOptions} showModalMessage={showModalMessage} />} />

      {/* Family Tree Page */}
      <Route path="/pedigree" element={
        <FamilyTreePage
          API_BASE_URL={API_BASE_URL}
          authToken={authToken}
          myAnimals={myAnimalsForCalculator}
          userProfile={userProfile}
          onViewAnimal={handleViewAnimal}
        />
      } />

      {/* Lineage Finder */}
      <Route path="/lineage" element={
        <LineageFinderPage onViewAnimal={handleViewAnimal} speciesOptions={speciesOptions || []} />
      } />

      <Route path="/shared-animals" element={<SharedAnimalsPage onViewAnimal={handleViewAnimal} />} />
      <Route path="/contracts" element={<ContractsPage userProfile={userProfile} />} />
      <Route path="/sitters" element={<SittersPage />} />
      <Route path="/line-report" element={<LineReportPage breedingLineDefs={breedingLineDefs} onViewAnimal={handleViewAnimal} />} />

      {/* Report Page */}
      <Route path="/report" element={
        <ReportPage
          authToken={authToken}
          userProfile={userProfile}
          showModalMessage={showModalMessage}
        />
      } />

      {/* Resources Page  public, unauthenticated route */}
      <Route path="/resources" element={<ResourcesPage API_BASE_URL={API_BASE_URL} authToken={authToken} />} />

      {/* Morningstar homepage & public pages — hostname gated */}
      {isMorningstar() && (
        <>
          <Route path="/" element={<HomePage />} />
          <Route path="/about-me" element={<HomePage />} />
          <Route path="/adoption-process" element={<HomePage />} />
          <Route path="/breeding-objectives" element={<HomePage />} />
          <Route path="/breeding-lines" element={<HomePage />} />
          <Route path="/breeding-males" element={<HomePage />} />
          <Route path="/breeding-females" element={<HomePage />} />
          <Route path="/planned-litters" element={<HomePage />} />
          <Route path="/mated-litters" element={<HomePage />} />
          <Route path="/born-litters" element={<HomePage />} />
          <Route path="/past-litters" element={<HomePage />} />
          <Route path="/ready-for-adoption" element={<HomePage />} />
          <Route path="/available-for-reservation" element={<HomePage />} />
          <Route path="/care-guidelines" element={<HomePage />} />

          <Route path="/about-me" element={<HomePage />} />
          <Route path="/adoption-policies" element={<HomePage />} />
          <Route path="/faq" element={<HomePage />} />
          <Route path="/contact" element={<HomePage />} />
          <Route path="/enquire" element={<HomePage />} />
          <Route path="/introducing-mice" element={<HomePage />} />
          <Route path="/summary-guide" element={<HomePage />} />
          <Route path="/experience-and-mentorship" element={<HomePage />} />
          <Route path="/space-housing-and-equipment" element={<HomePage />} />
          <Route path="/genetics-and-inheritance" element={<HomePage />} />
          <Route path="/selecting-breeding-mice" element={<HomePage />} />
          <Route path="/health-and-welfare" element={<HomePage />} />
          <Route path="/quarantine-and-biosecurity" element={<HomePage />} />
          <Route path="/pregnancy-birth-and-litter-care" element={<HomePage />} />
          <Route path="/finances" element={<HomePage />} />
          <Route path="/offspring-and-placement" element={<HomePage />} />
          <Route path="/time-records-and-commitment" element={<HomePage />} />
        </>
      )}
      



 
       
       
       
       
 
       
       

    </Routes>
    </Suspense>
    </RouteErrorBoundary>
  );
}

export default AppRoutes;
