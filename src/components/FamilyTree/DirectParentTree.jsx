
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import apiClient from '../../utils/apiClient';
import { ReactFlow, Controls, Background } from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { Mars, Venus, Cat } from 'lucide-react';

// ============================================================
// NODE COMPONENT
// ============================================================

const DirectParentTreeNode = ({ node, onNodeClick, onViewAnimal }) => {
  const { t } = useTranslation();
  const { image, label } = node.data;
  const isMale = node.data.gender === 'Male';
  const isFemale = node.data.gender === 'Female';
  const borderColor = isMale
    ? 'border-blue-500'
    : isFemale
    ? 'border-pink-500'
    : 'border-gray-300';
  const bgColor = 'bg-white';

  const handleClick = () => {
    onNodeClick?.(node.data.id);
    onViewAnimal?.(node.data.animal);
  };

  return (
    <div
      className={`rounded-xl border-2 ${borderColor} ${bgColor} p-2 transition-all cursor-pointer hover:shadow-md`}
      onClick={handleClick}
    >
      {/* Image area - shows placeholder if no image */}
      <div className="h-24 w-full bg-gray-100 dark:bg-dark-card-bg flex items-center justify-center mb-2">
        {image ? (
          <img
            src={image}
            alt=""
            className="max-w-full max-h-full object-cover"
            draggable={false}
          />
        ) : (
  <div className="flex items-center justify-center text-gray-400">
    <Cat size={40} strokeWidth={1.5} aria-hidden="true" />
  </div>
)}
      </div>

      {/* Card content (label is a pre-built JSX card from addNode) */}
      {label}
    </div>
  );
};

// ============================================================
// LAYOUT SETTINGS
// ============================================================

// Approximate width of each animal card, including its border.
const NODE_WIDTH = 180;

// Horizontal gap between the sire and dam cards of the same animal.
// Lower this to bring the two parents closer together.
const WITHIN_PAIR_GAP = 24;

// Minimum horizontal gap between separate branches.
// Increase this if cards from different pairs still overlap.
const BETWEEN_BRANCH_GAP = 28;

// Vertical distance between generations.
const GENERATION_HEIGHT = 300;

// Number of ancestor generations to display.
const MAX_DEPTH = 6;

// Cache timeout in milliseconds (24 hours)
const CACHE_TTL = 86400000;

// ============================================================
// COMPONENT
// ============================================================

const DirectParentTree = ({
  focusAnimalId,
  focusAnimal = null,
  authToken,
  maxDepth = 6,
  onNodeClick,
  onViewAnimal,
  onError,
}) => {
  const { t } = useTranslation();
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    if (!focusAnimalId) {
      setNodes([]);
      setEdges([]);
      setLoading(false);
      return;
    }



    // Litter IDs (CTL…) are never fetchable as animals. When no focusAnimal
    // is provided for a litter, skip fetching to avoid a 404.
    if (!focusAnimal && String(focusAnimalId).startsWith('CTL')) {

      setNodes([]);
      setEdges([]);
      setLoading(false);
      return;
    }

    // Check for cached tree data in localStorage
    // Caching disabled (React elements not serializable). Re-fetch on each view.
    const cached = null;
    const now = Date.now();

    let useCache = false;
    let cachedData = null;

    if (cached) {
      try {
        const parsed = JSON.parse(cached);
        // Use cache if within TTL and animal ID matches
        if (now - parsed.timestamp < CACHE_TTL && parsed.focusAnimalId === focusAnimalId) {
          useCache = true;
          cachedData = parsed.nodes;
          setNodes(parsed.nodes);
          setEdges(parsed.edges);
          setLoading(false);
        }
      } catch {
        // Invalid cache, proceed to fetch fresh data
      }
    }

    if (!useCache) {
      const fetchOne = async (id) => {

        if (!id) return null;

        try {
          const response = await apiClient.get(
            `/animals/any/${encodeURIComponent(id)}`,
            authToken
              ? { headers: { Authorization: `Bearer ${authToken}` } }
              : undefined
          );

          return response.data;
        } catch (error) {
          if (!cancelled) onError?.(error);
          return { id_public: id, name: t('misc.unknown') };
        }
      };

      const getParentId = (animal, fields) => {
      for (const field of fields) {
        const value = animal?.[field];

        if (value && typeof value === 'string') {
          return value;
        }

        if (value && typeof value === 'number') {
          return String(value);
        }
      }

      return null;
    };

    const run = async () => {
      setLoading(true);

      try {
        // ----------------------------------------------------
        // STEP 1: Fetch the ancestor tree.
        // ----------------------------------------------------

        const animalMap = new Map();
        const rootId = String(focusAnimalId);
        const queue = [];
        const visited = new Set();
        visited.add(rootId);

        // Resolve the root node: use a pre-resolved focus animal (e.g. a litter)
        // when provided, otherwise fetch it from the API like a regular animal.
        let rootAnimal = focusAnimal || null;
        if (!rootAnimal) {
          rootAnimal = await fetchOne(rootId);
        }
        if (!rootAnimal) {
          setLoading(false);
          return;
        }

        const rootSireId = getParentId(rootAnimal, [
          'sireId_public',
          'sireCtuid',
          'sireId',
        ]);
        const rootDamId = getParentId(rootAnimal, [
          'damId_public',
          'damCtuid',
          'damId',
        ]);
        // (debug removed)

        animalMap.set(rootId, {
          id: rootId,
          animal: rootAnimal,
          sireId: rootSireId,
          damId: rootDamId,
        });



        if (rootSireId && !visited.has(String(rootSireId))) {
          queue.push({ id: String(rootSireId), depth: 1 });
        }
        if (rootDamId && !visited.has(String(rootDamId))) {
          queue.push({ id: String(rootDamId), depth: 1 });
        }



        // Fetch one generation at a time, with every animal of that generation
        // requested in parallel. Fetching ancestors one by one made a 6-generation
        // tree (up to 126 animals) take minutes, which looked like it was stuck.
        let currentLevel = queue.splice(0, queue.length);

        while (currentLevel.length > 0) {
          if (cancelled) return;

          const batch = [];
          currentLevel.forEach((current) => {
            const id = String(current.id);
            if (!id || current.depth > maxDepth || visited.has(id)) return;
            visited.add(id);
            batch.push({ id, depth: current.depth });
          });

          const results = await Promise.all(batch.map((item) => fetchOne(item.id)));

          if (cancelled) return;

          const nextLevel = [];

          batch.forEach((item, index) => {
            const animal = results[index];

            if (!animal) return;

            const sireId = getParentId(animal, [
              'sireId_public',
              'sireCtuid',
              'sireId',
            ]);

            const damId = getParentId(animal, [
              'damId_public',
              'damCtuid',
              'damId',
            ]);

            animalMap.set(item.id, {
              id: item.id,
              animal,
              sireId,
              damId,
            });

            if (item.depth < maxDepth) {
              if (sireId && !visited.has(String(sireId))) {
                nextLevel.push({ id: String(sireId), depth: item.depth + 1 });
              }

              if (damId && !visited.has(String(damId))) {
                nextLevel.push({ id: String(damId), depth: item.depth + 1 });
              }
            }
          });

          currentLevel = nextLevel;
        }

        if (cancelled) return;

        // ----------------------------------------------------
        // STEP 2: Calculate required width for every subtree.
        //
        // This prevents neighboring branches from overlapping.
        // A leaf needs only its own card width.
        // A node with parents reserves space for both branches.
        // ----------------------------------------------------

        const subtreeWidths = new Map();
        const widthVisiting = new Set();

        const getSubtreeWidth = (id, depth = 0) => {
          const key = String(id);

          if (subtreeWidths.has(key)) {
            return subtreeWidths.get(key);
          }

          const entry = animalMap.get(key);

          if (!entry || depth >= maxDepth) {
            return NODE_WIDTH;
          }

          // Guard against circular pedigree references.
          if (widthVisiting.has(key)) {
            return NODE_WIDTH;
          }

          widthVisiting.add(key);

          const sireExists =
            entry.sireId &&
            animalMap.has(String(entry.sireId));

          const damExists =
            entry.damId &&
            animalMap.has(String(entry.damId));

          let width = NODE_WIDTH;

          if (sireExists && damExists) {
            const sireWidth = getSubtreeWidth(
              entry.sireId,
              depth + 1
            );

            const damWidth = getSubtreeWidth(
              entry.damId,
              depth + 1
            );

            // Each parent's branch reserves its own width.
            width =
              sireWidth +
              BETWEEN_BRANCH_GAP +
              WITHIN_PAIR_GAP +
              damWidth;
          } else if (sireExists) {
            width = Math.max(
              NODE_WIDTH,
              getSubtreeWidth(entry.sireId, depth + 1)
            );
          } else if (damExists) {
            width = Math.max(
              NODE_WIDTH,
              getSubtreeWidth(entry.damId, depth + 1)
            );
          }

          widthVisiting.delete(key);

          subtreeWidths.set(key, width);

          return width;
        };

        getSubtreeWidth(rootId);

        // ----------------------------------------------------
        // STEP 3: Position nodes using their reserved widths.
        //
        // Every subtree receives its own horizontal region.
        // Parent cards are placed inside that region, with the
        // sire on the left and the dam on the right.
        // ----------------------------------------------------

        const ns = [];
        const es = [];
        let nodeCounter = 0;

        const placedNodes = new Map();
        const edgeKeys = new Set();

        const addNode = (id, depth, left, right, path) => {
          const key = String(id);
          const entry = animalMap.get(key);

          if (!entry) return;

          // Avoid duplicate rendering and infinite recursion.
          if (path.has(key)) return;

          const { animal, sireId, damId } = entry;
          const nodeId = `node-${nodeCounter++}`;

          const centerX = (left + right) / 2;
          const y = (MAX_DEPTH - depth) * GENERATION_HEIGHT;

          placedNodes.set(key, {
            nodeId,
            x: centerX,
            y,
          });

          ns.push({
            id: nodeId,
            type: 'default',
            position: {
              x: centerX - NODE_WIDTH / 2,
              y,
            },
            style: {
              width: NODE_WIDTH,
              padding: 0,
              border: 'none',
              background: 'transparent',
            },
            data: {
              id: key,
              animal,
              label: (
                <div
  style={{
    boxSizing: 'border-box',
    width: NODE_WIDTH,
    minHeight: 250,
    border: '1px solid #ccc',
    padding: 8,
    borderRadius: 8,
    background: '#fff',
    textAlign: 'center',
    overflow: 'visible',
  }}
>
                  {animal?.birthDate && (
                    <div
                      style={{
                        fontSize: 11,
                        color: '#666',
                        marginBottom: 4,
                        textAlign: 'center',
                      }}
                    >
                      {String(animal.birthDate).slice(0, 10)}
                    </div>
                  )}

                  
                  <div
                    style={{
                      width: '100%',
                      height: 160,
                      background: '#f3f4f6',
                      borderRadius: 4,
                      overflow: 'hidden',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    {animal?.imageUrl && (
                      <img
                        src={animal.imageUrl}
                        alt=""
                        onError={(event) => {
                          event.currentTarget.style.display = 'none';
                          event.currentTarget.nextElementSibling.style.display = 'flex';
                        }}
                        style={{
                          display: 'block',
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                        }}
                      />
                    )}

                    <div
                      style={{
                        display: animal?.imageUrl ? 'none' : 'flex',
                        width: '100%',
                        height: '100%',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#9ca3af',
                      }}
                    >
                      <Cat size={48} strokeWidth={1.5} aria-hidden="true" />
                    </div>
                  </div>


                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      marginTop: 6,
                      minWidth: 0,
                    }}
                  >
                    <span
                      style={{
                        flexShrink: 0,
                        color:
                          animal?.gender === 'Male'
                            ? '#3b82f6'
                            : animal?.gender === 'Female'
                            ? '#ec4899'
                            : '#9ca3af',
                      }}
                    >
                      {animal?.gender === 'Male' ? (
                        <Mars size={14} />
                      ) : animal?.gender === 'Female' ? (
                        <Venus size={14} />
                      ) : null}
                    </span>

                    <span
                      style={{
                        fontWeight: 600,
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {[
                        animal?.prefix,
                        animal?.name,
                        animal?.suffix,
                      ]
                        .filter(Boolean)
                        .join(' ') || t('misc.unknown')}
                    </span>
                  </div>

                  <div
                    style={{
                      minHeight: 18,
                      borderRadius: 3,
                      marginTop: 6,
                      background:
                        animal?.status === 'Alive'
                          ? '#22c55e'
                          : '#94a3b8',
                      color: 'white',
                      fontSize: 11,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      textAlign: 'center',
                    }}
                  >
                    {
                      animal?.status
                        ? t(`animalList.${String(animal.status).toLowerCase()}`, { defaultValue: animal.status })
                        : t('misc.unknown')
                    }
                  </div>
                </div>
              ),
            },
          });

          if (depth >= MAX_DEPTH) return;

          const nextPath = new Set(path);
          nextPath.add(key);

          const sireExists =
            sireId && animalMap.has(String(sireId));

          const damExists =
            damId && animalMap.has(String(damId));

          const sireWidth = sireExists
            ? getSubtreeWidth(sireId, depth + 1)
            : 0;

          const damWidth = damExists
            ? getSubtreeWidth(damId, depth + 1)
            : 0;

          let sireCenter;
          let damCenter;

          if (sireExists && damExists) {
            const combinedWidth =
              sireWidth + WITHIN_PAIR_GAP + damWidth;

            const pairLeft = centerX - combinedWidth / 2;

            sireCenter = pairLeft + sireWidth / 2;
            damCenter =
              pairLeft + sireWidth + WITHIN_PAIR_GAP +
              damWidth / 2;
          } else if (sireExists) {
            sireCenter = centerX - NODE_WIDTH / 2 -
              BETWEEN_BRANCH_GAP - sireWidth / 2;
          } else if (damExists) {
            damCenter = centerX + NODE_WIDTH / 2 +
              BETWEEN_BRANCH_GAP + damWidth / 2;
          }

          if (sireExists) {
            const childLeft = sireCenter - sireWidth / 2;
            const childRight = sireCenter + sireWidth / 2;

            addNode(
              sireId,
              depth + 1,
              childLeft,
              childRight,
              nextPath
            );

            const parentNode = placedNodes.get(String(sireId));
            const edgeKey = `${parentNode?.nodeId}-${nodeId}`;

            if (parentNode && !edgeKeys.has(edgeKey)) {
              edgeKeys.add(edgeKey);

              es.push({
                id: edgeKey,
                source: parentNode.nodeId,
                target: nodeId,
                type: 'straight',
                style: {
                  stroke: '#888',
                  strokeWidth: 1,
                },
              });
            }
          }

          if (damExists) {
            const childLeft = damCenter - damWidth / 2;
            const childRight = damCenter + damWidth / 2;

            addNode(
              damId,
              depth + 1,
              childLeft,
              childRight,
              nextPath
            );

            const parentNode = placedNodes.get(String(damId));
            const edgeKey = `${parentNode?.nodeId}-${nodeId}`;

            if (parentNode && !edgeKeys.has(edgeKey)) {
              edgeKeys.add(edgeKey);

              es.push({
                id: edgeKey,
                source: parentNode.nodeId,
                target: nodeId,
                type: 'straight',
                style: {
                  stroke: '#888',
                  strokeWidth: 1,
                },
              });
            }
          }
        };

        const rootWidth = getSubtreeWidth(rootId);
        const rootLeft = -rootWidth / 2;

        addNode(
          rootId,
          0,
          rootLeft,
          rootLeft + rootWidth,
          new Set()
        );

        if (!cancelled) {
          setNodes(ns);
          setEdges(es);
          setLoading(false);

          // Caching disabled: tree nodes contain pre-built React elements (JSX)
          // in `label`, which are not serializable via JSON.stringify/parse.
          // Re-hydrating them from cache produces plain objects that trigger
          // React error #31. Re-fetching on each view is fast (apiClient
          // caches GETs offline).
        }
      } catch (error) {
        console.error('Failed to build pedigree tree:', error);

        if (!cancelled) {
          setNodes([]);
          setEdges([]);
          setLoading(false);
        }
      }
    };

    run();
    }

    return () => {
      cancelled = true;
    };
  }, [focusAnimalId, focusAnimal, authToken, maxDepth, onError, t]);

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        {t('animals.ui.loadingFamilyTree')}
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height: '90%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        fitView
        fitViewOptions={{ padding: 0.15, maxZoom: 1 }}
        minZoom={0.05}
        onNodeClick={(_, node) => {
          onNodeClick?.(node.data.id);
          onViewAnimal?.(node.data.animal);
        }}
        node={{ component: DirectParentTreeNode }}
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default DirectParentTree;
