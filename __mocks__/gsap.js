const mockTimeline = {
  to: jest.fn().mockReturnThis(),
  fromTo: jest.fn().mockReturnThis(),
  kill: jest.fn(),
};

const mockGsap = {
  registerPlugin: jest.fn(),
  timeline: jest.fn(() => mockTimeline),
  to: jest.fn().mockReturnThis(),
  fromTo: jest.fn().mockReturnThis(),
  set: jest.fn().mockReturnThis(),
  config: jest.fn(),
};

const mockScrollTrigger = {
  getAll: jest.fn(() => []),
  kill: jest.fn(),
};

module.exports = {
  gsap: mockGsap,
  ScrollTrigger: mockScrollTrigger,
};