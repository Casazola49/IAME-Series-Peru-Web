export const GLTFLoader = jest.fn().mockImplementation(() => ({
  load: jest.fn(),
  parse: jest.fn(),
}));