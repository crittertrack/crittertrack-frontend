// GET /animals/public-all - Fetch all animals without authentication
// This endpoint is specifically for breeding galleries that need to display data publicly
// Returns ALL fields on the Animal model for public unauthenticated use
router.get('/animals/public-all', async (req, res) => {
  try {
    // Fetch all animals - no authentication required
    // Return ALL fields existing on the Animal model
    const animals = await Animal.find({}).lean();
    
    res.json(animals);
  } catch (error) {
    console.error('Error fetching public animals:', error);
    res.status(500).json({ message: 'Error fetching animals', error: error.message });
  }
});