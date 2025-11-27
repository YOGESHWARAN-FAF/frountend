import { MdAdd } from 'react-icons/md';

interface FloatingButtonProps {
  onClick: () => void;
  ariaLabel?: string;
}

const FloatingButton = ({ onClick, ariaLabel = 'Add' }: FloatingButtonProps) => {
  return (
    <button
      onClick={onClick}
      className="fixed bottom-8 right-8 w-14 h-14 bg-primary hover:bg-primary-hover text-white rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-110 flex items-center justify-center z-50"
      aria-label={ariaLabel}
    >
      <MdAdd className="text-3xl" />
    </button>
  );
};

export default FloatingButton;
