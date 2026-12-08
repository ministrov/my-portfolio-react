import { describe, expect, it } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import useProjectsFilter from './useProjectsFilter';
import { projects } from '../sections/projects/projects';

describe('useProjectsFilter', () => {
  it('начальное состояние', () => {
    const { result } = renderHook(() => useProjectsFilter());

    expect(result.current.state.activeFilter).toBe('All');
    expect(result.current.state.filteredProjects).toHaveLength(8);
  });
});

console.warn(act, projects);
