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

  it('выбор фильтра React', () => {
    const { result } = renderHook(() => useProjectsFilter());

    act(() => {
      result.current.handleFilterClick('React');
    });

    expect(result.current.state.activeFilter).toBe('React');
    expect(result.current.state.filteredProjects).toHaveLength(4);

    result.current.state.filteredProjects.forEach((project) => {
      expect(project.skills).toContain('React');
    });
  });

  it('возврат на All', () => {
    const { result } = renderHook(() => useProjectsFilter());
    act(() => {
      result.current.handleFilterClick('React');
    });

    expect(result.current.state.filteredProjects).toHaveLength(4);

    act(() => {
      result.current.handleFilterClick('All');
    });

    expect(result.current.state.activeFilter).toBe('All');
    expect(result.current.state.filteredProjects).toHaveLength(8);
  });

  it('исходный массив не мутирован', () => {
    const { result } = renderHook(() => useProjectsFilter());
    act(() => {
      result.current.handleFilterClick('React');
    });

    expect(projects).toHaveLength(8);
    expect(result.current.state.filteredProjects).toHaveLength(4);
    expect(result.current.state.filteredProjects).not.toBe(projects);
  });
});
