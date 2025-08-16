import React from 'react';

interface Props {
  name: string;
  age?: number;
}

const TestComponent: React.FC<Props> = ({ name, age }) => {
  const handleClick = () => {
    console.log('Button clicked!');
  };

  return (
    <div className="container">
      <h1>Hello, {name}!</h1>
      {age && <p>Age: {age}</p>}
      <button onClick={handleClick}>
        Click me
      </button>
      <div>
        <span>This is a test component</span>
      </div>
    </div>
  );
};

export default TestComponent;