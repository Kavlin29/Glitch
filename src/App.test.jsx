import { describe, it, expect, beforeAll } from 'vitest';
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App, { getFences, sha256, sanitizeHTML } from './App';

// Mock Canvas 2D Context to prevent jsdom rendering crashes
beforeAll(() => {
  HTMLCanvasElement.prototype.getContext = () => {
    return {
      clearRect: () => {},
      beginPath: () => {},
      arc: () => {},
      fill: () => {},
      stroke: () => {},
      fillRect: () => {},
      save: () => {},
      restore: () => {},
      translate: () => {},
      rotate: () => {},
      scale: () => {},
      lineTo: () => {},
      moveTo: () => {},
      closePath: () => {},
      fillText: () => {},
      roundRect: () => {},
      measureText: () => ({ width: 0 }),
      createLinearGradient: () => ({
        addColorStop: () => {},
      }),
      createRadialGradient: () => ({
        addColorStop: () => {},
      }),
    };
  };

  // Mock AudioContext to prevent errors
  window.AudioContext = window.AudioContext || function() {
    return {
      state: 'suspended',
      resume: async () => {},
      close: async () => {},
      currentTime: 0,
      destination: {},
      createOscillator: () => ({
        type: 'sine',
        frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, linearRampToValueAtTime: () => {} },
        connect: () => {},
        start: () => {},
        stop: () => {}
      }),
      createGain: () => ({
        gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
        connect: () => {}
      })
    };
  };
});

describe('Helper Logic Functions', () => {
  it('getFences returns correct vertical fence counts and coordinates for each level', () => {
    // Level 1: 0 fences
    const fencesLvl1 = getFences(1);
    expect(fencesLvl1).toHaveLength(0);

    // Level 2: 1 fence at x=300
    const fencesLvl2 = getFences(2);
    expect(fencesLvl2).toHaveLength(1);
    expect(fencesLvl2[0]).toEqual({ type: 'vertical', x: 300 });

    // Level 3: 2 fences at x=200, x=400
    const fencesLvl3 = getFences(3);
    expect(fencesLvl3).toHaveLength(2);
    expect(fencesLvl3[0].x).toBe(200);
    expect(fencesLvl3[1].x).toBe(400);

    // Level 4: 3 fences at x=150, x=300, x=450
    const fencesLvl4 = getFences(4);
    expect(fencesLvl4).toHaveLength(3);
    expect(fencesLvl4[0].x).toBe(150);
    expect(fencesLvl4[1].x).toBe(300);
    expect(fencesLvl4[2].x).toBe(450);
  });

  it('sha256 utility calculates correct hash values', () => {
    // Verify sha256 output of "test"
    const hash = sha256('test');
    expect(hash).toBe('0c4e9d425d19dfbe92d22a2aac5ce01d2754bb96b7c6a8d5074125c1ddf63fac');
  });

  it('sanitizeHTML encodes HTML entities and prevents XSS inputs', () => {
    const dangerousInput = '<script>alert("xss")</script>';
    const cleanOutput = sanitizeHTML(dangerousInput);
    expect(cleanOutput).toBe('&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;');
  });
});

describe('App Component Mounting and Core State Controls', () => {
  it('renders UI controls and sections successfully', () => {
    // Set mock user data to bypass Title/Auth
    const mockUser = { username: "TESTER", avatar: "🤖", highScore: 100, clearance: 3 };
    localStorage.setItem("AG_USER_DATA", JSON.stringify(mockUser));
    localStorage.setItem("tutorialSeen", "true");

    render(<App />);

    // Click Level 1 to enter briefing and then commence
    const level1 = screen.getByText(/Lush Meadow/i);
    fireEvent.click(level1);
    const commenceBtn = screen.getByText(/COMMENCE DECRYPTION/i);
    fireEvent.click(commenceBtn);

    expect(screen.getByText(/DRONE STEERING/i)).toBeInTheDocument();
    expect(screen.getByText(/HARVEST SPEED/i)).toBeInTheDocument();
    expect(screen.getByText(/CLOSE CALLS/i)).toBeInTheDocument();
    expect(screen.getByText(/CURRENT LEVEL/i)).toBeInTheDocument();

    localStorage.clear();
  });

  it('toggles gravity state when gravity override control button is clicked or spacebar pressed', () => {
    // Set mock user data to bypass Title/Auth
    const mockUser = { username: "TESTER", avatar: "🤖", highScore: 100, clearance: 3 };
    localStorage.setItem("AG_USER_DATA", JSON.stringify(mockUser));
    localStorage.setItem("tutorialSeen", "true");

    render(<App />);

    // Click Level 1 to enter briefing and then commence
    const level1 = screen.getByText(/Lush Meadow/i);
    fireEvent.click(level1);
    const commenceBtn = screen.getByText(/COMMENCE DECRYPTION/i);
    fireEvent.click(commenceBtn);

    const overrideButton = screen.getByText(/HOLD TO OVERRIDE SECURITY FENCE/i);
    expect(overrideButton).toBeInTheDocument();

    // Trigger mousedown to simulate overriding security fence
    fireEvent.mouseDown(overrideButton);
    expect(screen.getByText(/ALTERING GRAVITY WAVES/i)).toBeInTheDocument();

    // Trigger mouseup to release gravity
    fireEvent.mouseUp(overrideButton);
    expect(screen.getByText(/HOLD TO OVERRIDE SECURITY FENCE/i)).toBeInTheDocument();

    localStorage.clear();
  });

  it('navigates the Interactive Tutorial step-by-step and saves tutorialSeen state', () => {
    const mockUser = { username: "TESTER", avatar: "🤖", highScore: 100, clearance: 3 };
    localStorage.setItem("AG_USER_DATA", JSON.stringify(mockUser));

    render(<App />);

    // Click Level 1 to enter briefing and then commence
    const level1 = screen.getByText(/Lush Meadow/i);
    fireEvent.click(level1);
    const commenceBtn = screen.getByText(/COMMENCE DECRYPTION/i);
    fireEvent.click(commenceBtn);

    // Step 1 check
    expect(screen.getByText(/STEP 1 OF 3/i)).toBeInTheDocument();
    expect(screen.getByText(/Press & HOLD Spacebar/i)).toBeInTheDocument();

    // Click NEXT
    const nextBtn = screen.getByText(/NEXT/i);
    fireEvent.click(nextBtn);

    // Step 2 check
    expect(screen.getByText(/STEP 2 OF 3/i)).toBeInTheDocument();
    expect(screen.getByText(/Track your real-time score/i)).toBeInTheDocument();

    // Click NEXT again
    fireEvent.click(screen.getByText(/NEXT/i));

    // Step 3 check
    expect(screen.getByText(/STEP 3 OF 3/i)).toBeInTheDocument();
    expect(screen.getByText(/Enable Motion Control/i)).toBeInTheDocument();

    // Click FINISH
    const finishBtn = screen.getByText(/FINISH/i);
    fireEvent.click(finishBtn);

    // Overlay should be gone and localStorage flag saved
    expect(screen.queryByText(/STEP 3 OF 3/i)).not.toBeInTheDocument();
    expect(localStorage.getItem("tutorialSeen")).toBe("true");

    localStorage.clear();
  });
});
