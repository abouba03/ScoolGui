import Image from "next/image";

export const Partenair = () => {
  return (
    <>
      <div className="mt-10 py-8">
        <div className="text-center text-2xl font-semibold text-gray-800">
          Approuvé par + 500 entreprises en Guinée
        </div>
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-6 justify-items-center px-5">
          <Image
            src="/partenaires/1.png"
            alt="Partenaire 1"
            width={80}
            height={30}
            className="object-contain"
          />
          <Image
            src="/partenaires/2.png"
            alt="Partenaire 2"
            width={80}
            height={30}
            className="object-contain"
          />
          <Image
            src="/partenaires/3.png"
            alt="Partenaire 3"
            width={80}
            height={30}
            className="object-contain"
          />
          <Image
            src="/partenaires/4.png"
            alt="Partenaire 4"
            width={80}
            height={30}
            className="object-contain"
          />
          <Image
            src="/partenaires/5.png"
            alt="Partenaire 5"
            width={80}
            height={30}
            className="object-contain"
          />
          <Image
            src="/partenaires/6.png"
            alt="Partenaire 6"
            width={80}
            height={30}
            className="object-contain"
          />
        </div>
      </div>
    </>
  );
};
