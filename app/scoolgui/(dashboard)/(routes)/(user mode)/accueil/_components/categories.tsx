"use client";

import { Category } from "@prisma/client";

import {
    FcCalculator ,
    FcEngineering ,
    FcBiotech ,
    FcBiohazard ,
    FcSearch ,
    FcRadarPlot ,
    FcFinePrint,
    FcMultipleDevices ,
    FcLibrary 
} from "react-icons/fc"
import { IconType } from "react-icons";
import { CategoryItem } from "./category-item";

interface CategoriesProps {
    items: Category[];
}


const iconMap: Record<Category["name"], IconType> = {
    "Mathematics": FcCalculator ,
    "Physics": FcEngineering ,
    "Biology ": FcBiotech ,
    "Chemistry ": FcBiohazard ,
    "Geography ": FcSearch ,
    "Geometry ": FcRadarPlot ,
    "Science ": FcFinePrint ,
    "information technology": FcMultipleDevices ,
    "Art": FcLibrary   
};


export const Categories = ({
    items,
}: CategoriesProps) => {
    return (
        <div className="flex items-center gap-x-2 overflow-x-auto pb-2">
            {items.map((item) => (
                <CategoryItem 
                 key={item.id}
                 label={item.name}
                 icon={iconMap[item.name]}
                 value={item.id}
                />
            ))}
            
        </div>
    )
}