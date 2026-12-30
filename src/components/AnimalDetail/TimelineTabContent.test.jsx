import { renderHook } from '@testing-library/react';
import i18n from '../../i18n';
import { useAnimalTimelineEvents } from './TimelineTabContent';

test.each([
    ['Deceased', 'animalDetail.tabs.animalDeceased'],
    ['Culled', 'animalDetail.tabs.animalCulled'],
])('shows the death of a %s animal on the timeline', (status, titleKey) => {
    const animal = { status, deceasedDate: '2026-03-04T00:00:00.000Z' };
    const { result } = renderHook(() => useAnimalTimelineEvents(animal, '', null));
    expect(result.current).toEqual([
        expect.objectContaining({ type: 'status', date: animal.deceasedDate, title: i18n.t(titleKey) }),
    ]);
});
