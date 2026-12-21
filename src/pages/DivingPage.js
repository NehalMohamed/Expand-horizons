// Module overview: DivingPage feature logic and route-level wiring.
import React, { useState, useEffect } from 'react';
import SliderSection from "../components/SliderSection";
import ToursSection from "../components/ToursSection";
import DivingFilters from "../components/DivingFilters";
import { useSelector } from "react-redux";

// Component entry point for DivingPage.
const DivingPage = () => {
   const [filters, setFilters] = useState(null);
   const { toursSectionTrips: trips, loading } = useSelector((state) => state.trips);

   // Keep filters visible while one is active so the user can undo an empty result.
   const hasActiveFilter =
      !!filters &&
      (filters.minPrice !== "" ||
         filters.maxPrice !== "" ||
         filters.destinations.length > 0);
   const showFilters = loading || trips.length > 0 || hasActiveFilter;

   useEffect(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
   }, []);

  return (
   <>
      <SliderSection />
      <ToursSection
         tripCategory={3}
         filters={filters}
         showFilters={showFilters}
         filtersSlot={
            <div hidden={!showFilters}>
               <DivingFilters onChange={setFilters} />
            </div>
         }
      />
   </>
  );
};

export default DivingPage;
