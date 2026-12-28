import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function IntroducingMice() {
  const { t } = useTranslation();
  const [openStages, setOpenStages] = useState({});
  const toggleStage = (number) => setOpenStages((current) => ({ ...current, [number]: !current[number] }));

  const stages = [
    {
      number: '01', title: 'What You Need', image: '/images/introducing-mice-preparation.jpg', imageAlt: 'Supplies prepared for introducing mice',
      summary: 'Prepare a suitable neutral enclosure and all the supplies before bringing the mice together. Having everything ready means you can focus on observing them throughout the introduction.',
      content: <>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Neutral enclosure</h3>
        <p className="mb-4">Use a clean, secure enclosure that has been thoroughly cleaned and stripped of previous smells and furnishings. I recommend a <strong>Ferplast Duna or a similar enclosure with solid sides and no bars</strong>. The material does not matter, provided it offers adequate ventilation. For introductions, I recommend an enclosure no larger than <strong>60 cm in length</strong>.</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Fresh bedding, food and water</h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li><strong>Fresh bedding:</strong> Use a fresh layer of suitable, clean bedding. Do not reuse bedding from either group's existing enclosure.</li>
          <li><strong>Food:</strong> Have their usual food ready. Scatter feeding can help keep the mice occupied and encourage natural foraging.</li>
          <li><strong>Water:</strong> Make sure fresh water is available and easily accessible throughout the introduction.</li>
        </ul>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Furnishings to prepare</h3>
        <p className="mb-3">Prepare the following items in advance. Thoroughly clean them and strip away any previous smells before the introduction:</p>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li><strong>One open item:</strong> Something without an enclosed hiding space, such as a ladder or branch.</li>
          <li><strong>One item with multiple openings:</strong> Such as a house or tunnel with more than one entrance and exit.</li>
          <li><strong>One item with a single opening:</strong> Such as a small hide or house with only one entrance.</li>
        </ul>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Time and supervision</h3>
        <p>Set aside enough uninterrupted time for the start of the introduction. Always start early in the morning, when mice are generally sleepier after their active period around dawn and dusk. Make sure you can stay nearby and supervise the mice throughout the process without interruptions.</p>
      </>,
    },
    {
      number: '02', title: 'Step 1 – The Neutral Enclosure', image: '/images/introducing-mice-step-1.jpg', imageAlt: 'A clean neutral enclosure prepared for a mouse introduction',
      summary: 'Start with the clean neutral enclosure, fresh bedding and scattered food. Keep the enclosure completely bare of furnishings and wait for 24 uninterrupted hours of stability.',
      content: <>
        <p className="mb-4">Start by placing all mice together in the clean, neutral enclosure with fresh bedding and scattered food. Introductions should begin early in the morning.</p>
        <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">No furnishings at this stage!</h3>
          <p>The enclosure must contain <strong>only fresh bedding and scattered food</strong>. Do not add hides, houses, tunnels, wheels, toys, platforms or any other furnishings. This simple setup is intentional. Adding objects too early can create places to claim or defend and disrupt the introduction. Do not add furnishings because you feel the mice might be bored; the priority is allowing them to settle together.</p>
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Behaviour to watch for</h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li><strong>Chasing:</strong> Some chasing can be part of establishing a hierarchy.</li>
          <li><strong>Food stealing:</strong> Occasional food stealing can happen, but watch for persistent behaviour that prevents others from eating.</li>
          <li><strong>Mounting:</strong> Mounting can occur during hierarchy establishment and is not automatically a sign of aggression.</li>
          <li><strong>Squeaking:</strong> Some squeaking is normal during social interactions. Pay attention to its frequency and context.</li>
        </ul>
        <p className="mb-5">These behaviours can be acceptable as long as the mice also have proper periods of peace and rest. They should not continue persistently for well over <strong>48 hours without proper breaks of rest</strong>. If tensions remain high and the mice cannot settle, reassess the situation.</p>
        <div className="rounded-xl border border-red-300/70 dark:border-red-900/70 bg-red-50/60 dark:bg-red-950/20 p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">When to intervene immediately</h3>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Blood is drawn:</strong> Stop the introduction and reassess. This is a serious warning sign, and this particular combination is unlikely to work without careful analysis and intervention.</li>
            <li><strong>Sustained attacks:</strong> One mouse repeatedly attacks another with clear intent to injure.</li>
            <li><strong>Relentless targeting:</strong> One mouse is persistently singled out, chased or cornered and cannot get away or rest.</li>
            <li><strong>Fighting in a ball:</strong> Mice lock together, roll around fighting or bite and hold on.</li>
            <li><strong>Access is blocked:</strong> A mouse is consistently prevented from reaching food or water.</li>
          </ul>
          <p className="mt-3">Do not wait for the 48-hour guideline if behaviour is escalating, a mouse is becoming increasingly distressed or the group cannot get proper breaks of rest. The 48-hour guideline is for ongoing but manageable hierarchy behaviour, never for aggression or injury.</p>
        </div>
        <p>Keep the mice in this step until they have been stable for an <strong>uninterrupted 24 hours</strong>.</p>
      </>,
    },
    {
      number: '03', title: 'Step 2 – The Open Item', image: '/images/introducing-mice-step-2.jpg', imageAlt: 'An open-ended branch or ladder used as mouse enclosure furnishing',
      summary: 'After 24 uninterrupted hours of stability, add one open item, such as a ladder or branch. The 24-hour stability period starts again.',
      content: <>
        <p className="mb-4">Once the mice have been stable for an uninterrupted 24 hours in the neutral enclosure, add <strong>ONE open-ended item</strong>, such as a ladder or branch. Do not add any other furnishings yet.</p>
        <p className="mb-4">The 24-hour stability period starts again from the moment the item is introduced.</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Behaviour to watch for</h3>
        <p className="mb-3">Continue monitoring chasing, food stealing, mounting and squeaking. Also pay close attention to <strong>resource guarding</strong>:</p>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>Does one mouse claim the new item as its own?</li><li>Does it chase or attack other mice that approach or try to use it?</li><li>Are other mice being prevented from accessing the item?</li>
        </ul>
        <p>The item should be available to the whole group, not become something one mouse tries to defend. Only move on once the group has again achieved <strong>24 uninterrupted hours of stability</strong>.</p>
      </>,
    },
    {
      number: '04', title: 'Step 3 – The Multiple-Opening Item', image: '/images/introducing-mice-step-3.jpg', imageAlt: 'A mouse house or tunnel with multiple openings',
      summary: 'After another 24 uninterrupted hours of stability, add one item with multiple openings, such as a house or tunnel with more than one entrance and exit.',
      content: <>
        <p className="mb-4">Once the mice have been stable for an uninterrupted 24 hours with the first furnishing, add <strong>ONE item with multiple openings</strong>, such as a house or tunnel with more than one entrance and exit.</p>
        <p className="mb-4">The 24-hour stability period starts again from the moment the new item is introduced.</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Behaviour to watch for</h3>
        <p className="mb-3">Continue monitoring the general behaviours from the previous steps, as well as resource guarding. Pay particular attention to whether any mouse:</p>
        <ul className="list-disc pl-5 space-y-2 mb-5"><li>Claims the item as its own.</li><li>Attacks or chases other mice approaching or entering it.</li><li>Prevents other mice from using the available entrances.</li></ul>
        <p>The multiple openings provide alternative ways in and out, but the item should still be accessible to the entire group. Only move on after another <strong>24 uninterrupted hours of stability</strong>.</p>
      </>,
    },
    {
      number: '05', title: 'Step 4 – The Single-Opening Item', image: '/images/introducing-mice-step-4.jpg', imageAlt: 'A small mouse hide with one entrance',
      summary: 'After another 24 uninterrupted hours of stability, add one item with a single opening, such as a small hide or house.',
      content: <>
        <p className="mb-4">Once the mice have been stable for an uninterrupted 24 hours with the previous furnishings, add <strong>ONE item with a single opening</strong>, such as a small hide or house with only one entrance.</p>
        <p className="mb-4">The 24-hour stability period starts again from the moment the new item is introduced.</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Behaviour to watch for</h3>
        <p className="mb-3">Continue monitoring all general behaviours and resource guarding. Pay particular attention to whether any mouse:</p>
        <ul className="list-disc pl-5 space-y-2 mb-5"><li>Claims the item as its own.</li><li>Attacks or chases other mice trying to enter.</li><li>Blocks the entrance or prevents other mice from accessing the hide.</li></ul>
        <p className="mb-4">A single entrance can be easier to guard, so watch interactions around this item especially closely. Only move on after another <strong>24 uninterrupted hours of stability</strong>.</p>
        <div className="rounded-xl bg-page-bg dark:bg-dark-bg p-4">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Adjusting the introduction</h3>
          <p className="mb-2">Not every group responds to every furnishing in the same way. If you notice resource guarding or increased tension around a particular item, try replacing it with a different item of the same type.</p>
          <p>Sometimes the group simply needs more time. You can return to the previous step by removing the newly introduced item and allowing the mice to settle again before trying to progress. The 24-hour periods are minimum requirements, not deadlines. If the mice need longer, give them that time. Serious aggression, injury or blood being drawn requires the introduction to be stopped and reassessed, not simply moved back a step.</p>
        </div>
      </>,
    },
    {
      number: '06', title: 'Step 5 – The Permanent Enclosure', image: '/images/introducing-mice-step-5.jpg', imageAlt: 'A permanent enclosure prepared for a group of mice',
      summary: 'Once the mice have completed the previous stages, move them into their permanent enclosure with the introduction bedding and repeat the same four stages from the beginning.',
      content: <>
        <p className="mb-4">Once the mice have successfully completed the previous steps, move them into their permanent enclosure. Transfer the bedding from the introduction enclosure into their permanent home. This helps preserve the familiar group scent rather than introducing an entirely new-smelling environment all at once.</p>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Restart the process from Step 1</h3>
        <ul className="list-disc pl-5 space-y-2 mb-5">
          <li>Begin with the transferred bedding and scattered food, without furnishings.</li><li>Follow the same four stages, adding the same items in the same order.</li><li>Apply the same 24-hour uninterrupted stability requirement at every stage.</li><li>Continue monitoring hierarchy behaviour, tension and resource guarding.</li>
        </ul>
        <p>Even though the mice have already settled together in the neutral enclosure, moving into a larger, unfamiliar space can change their behaviour. Treat this as a new introduction phase and do not skip any steps.</p>
      </>,
    },
    {
      number: '07', title: 'After the Introduction', image: '/images/introducing-mice-aftercare.jpg', imageAlt: 'A fully furnished and enriched mouse enclosure',
      summary: 'After completing all four stages in the permanent enclosure, gradually add the remaining furnishings and enrichment. Let the group settle into its complete environment before the first clean.',
      content: <>
        <p className="mb-4">Once the mice have successfully completed all four stages in their permanent enclosure, the structured introduction is considered complete. You can now gradually add the remaining furnishings and enrichment items.</p>
        <p className="mb-5">Continue observing the group as you introduce new items, as resource guarding or territorial behaviour can still develop around new additions. There is no need to rush; allow the mice time to adjust to each change before adding more.</p>
        <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-5">
          <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">Wait until the enclosure is fully enriched before cleaning</h3>
          <p>I recommend continuing to add the remaining furnishings and enrichment until the enclosure is fully set up before doing the first clean. This allows the mice to settle into their complete environment while keeping their familiar group scent intact. Avoid unnecessary cleaning or replacing the bedding during this settling-in period.</p>
        </div>
        <h3 className="font-semibold text-gray-800 dark:text-dark-text mb-2">The first one or two cleans</h3>
        <p>For the first one or two cleaning sessions, it can help to retain something carrying the group's familiar scent, such as a small amount of their existing bedding, or replace only part of the bedding rather than all of it. This helps preserve familiar group scents while the mice continue settling into their new environment.</p>
      </>,
    },
  ];

  return (
    <div className="min-h-screen bg-page-bg dark:bg-dark-bg px-3 sm:px-6 pt-1 pb-10 font-sans">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white dark:bg-dark-card-bg rounded-2xl shadow-lg p-4 sm:p-6">
          <nav className="mb-5">
            <NavLink to="/" className="text-sm text-gray-500 dark:text-dark-text-secondary hover:text-primary transition-colors inline-flex items-center gap-1">
              <span aria-hidden="true">←</span> {t('publicPages.goBack')}
            </NavLink>
          </nav>
          <header className="mb-8">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-800 dark:text-dark-text mb-3">Introducing Mice</h1>
            <p className="text-gray-700 dark:text-dark-text-secondary leading-relaxed">Introducing unfamiliar mice takes patience and careful observation. Follow the stages below in order, allowing the group to settle before making each change. Never rush the process.</p>
          </header>
          <div className="rounded-xl border border-primary/30 bg-page-bg dark:bg-dark-bg p-4 mb-6">
            <h2 className="font-semibold text-gray-800 dark:text-dark-text mb-2">No interference during introductions</h2>
            <p className="text-sm text-gray-700 dark:text-dark-text-secondary leading-relaxed">As difficult as it may feel, do not handle the mice, take individual mice out or interrupt their interactions during the introduction. Do not separate them simply because they are chasing, squeaking or mounting as part of normal hierarchy behaviour. Avoid rearranging the enclosure or moving furnishings while the process is underway. Give them the opportunity to establish their hierarchy without unnecessary human interference. Do not interfere at all unless their safety requires it. Serious aggression, fighting with intent to injure or blood being drawn are reasons to intervene immediately.</p>
          </div>
          <div className="space-y-5">
            {stages.map((stage, index) => {
              const isOpen = Boolean(openStages[stage.number]);
              const imageFirst = index % 2 === 0;
              return (
                <section key={stage.number} className="overflow-hidden rounded-2xl border border-pink-100 dark:border-gray-700 bg-white dark:bg-dark-card-bg shadow-sm">
                  <div className={`grid grid-cols-1 md:grid-cols-2 ${imageFirst ? '' : 'md:[&>*:first-child]:order-2'}`}>
                    <div className="relative min-h-[220px] sm:min-h-[260px]">
                      <img src={stage.image} alt={stage.imageAlt} className="absolute inset-0 w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div className="p-5 sm:p-6 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <span className="text-sm font-bold text-primary">{stage.number}</span>
                          <h2 className="text-xl font-bold text-gray-800 dark:text-dark-text">{stage.title}</h2>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-dark-text-secondary leading-relaxed">{stage.summary}</p>
                      </div>
                      <button type="button" onClick={() => toggleStage(stage.number)} className="mt-4 inline-flex items-center justify-between text-sm font-semibold text-primary hover:underline">
                        <span>{isOpen ? 'Show less' : 'Read more'}</span><span aria-hidden="true">{isOpen ? '↑' : '↓'}</span>
                      </button>
                    </div>
                  </div>
                  {isOpen && <div className="border-t border-pink-50 dark:border-gray-700 p-5 sm:p-6 bg-page-bg/50 dark:bg-dark-surface/50 text-gray-700 dark:text-dark-text-secondary text-sm space-y-4">{stage.content}</div>}
                </section>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
