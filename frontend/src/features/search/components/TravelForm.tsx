import React from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import type { SearchRequest, TripType } from '../../../shared/types/workflow.types';
import AirportSearch from './AirportSearch';
import { Calendar, Users, Briefcase } from 'lucide-react';

const formSchema = z
  .object({
    origin: z.string().min(1, 'Origin airport is required'),
    destination: z.string().min(1, 'Destination airport is required'),
    departureDate: z.string().min(1, 'Departure date is required'),
    returnDate: z.string().nullable().optional(),
    tripType: z.enum(['one_way', 'round_trip']),
    passengers: z.number().min(1).max(9),
    cabinClass: z.enum(['economy', 'premium_economy', 'business', 'first']),
  })
  .refine((data) => data.origin !== data.destination, {
    message: 'Origin and destination airports must be different',
    path: ['destination'],
  })
  .refine(
    (data) => {
      if (data.tripType === 'round_trip' && !data.returnDate) {
        return false;
      }
      return true;
    },
    {
      message: 'Return date is required for round trip',
      path: ['returnDate'],
    }
  )
  .refine(
    (data) => {
      if (data.departureDate && data.returnDate) {
        return new Date(data.returnDate) >= new Date(data.departureDate);
      }
      return true;
    },
    {
      message: 'Return date must be on or after departure date',
      path: ['returnDate'],
    }
  );

type FormValues = z.infer<typeof formSchema>;

interface TravelFormProps {
  onSubmit: (values: SearchRequest) => void;
  defaultValues?: Partial<SearchRequest> | null;
  isLoading?: boolean;
}

export const TravelForm: React.FC<TravelFormProps> = ({
  onSubmit,
  defaultValues,
  isLoading,
}) => {
  const todayStr = new Date().toISOString().split('T')[0];

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      origin: defaultValues?.origin || '',
      destination: defaultValues?.destination || '',
      departureDate: defaultValues?.departureDate || todayStr,
      returnDate: defaultValues?.returnDate || null,
      tripType: defaultValues?.tripType || 'one_way',
      passengers: defaultValues?.passengers || 1,
      cabinClass: defaultValues?.cabinClass || 'economy',
    },
  });

  const tripType = watch('tripType');
  const passengers = watch('passengers');

  const handleTripTypeToggle = (type: TripType) => {
    setValue('tripType', type);
    if (type === 'one_way') {
      setValue('returnDate', null);
    }
  };

  const handlePassengerChange = (amount: number) => {
    const nextVal = passengers + amount;
    if (nextVal >= 1 && nextVal <= 9) {
      setValue('passengers', nextVal);
    }
  };

  const onFormSubmit = (data: FormValues) => {
    onSubmit({
      origin: data.origin,
      destination: data.destination,
      departureDate: data.departureDate,
      returnDate: data.returnDate || null,
      tripType: data.tripType,
      passengers: data.passengers,
      cabinClass: data.cabinClass,
    });
  };

  return (
    <form onSubmit={handleSubmit(onFormSubmit)} className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
        <div className="trip-type-toggle">
          <div
            className={`toggle-option ${tripType === 'one_way' ? 'active' : ''}`}
            onClick={() => handleTripTypeToggle('one_way')}
          >
            One Way
          </div>
          <div
            className={`toggle-option ${tripType === 'round_trip' ? 'active' : ''}`}
            onClick={() => handleTripTypeToggle('round_trip')}
          >
            Round Trip
          </div>
        </div>
      </div>

      <div className="grid-form">
        <Controller
          name="origin"
          control={control}
          render={({ field }) => (
            <AirportSearch
              label="From"
              value={field.value}
              onChange={field.onChange}
              error={errors.origin?.message}
              placeholder="e.g. Delhi or DEL"
            />
          )}
        />

        <Controller
          name="destination"
          control={control}
          render={({ field }) => (
            <AirportSearch
              label="To"
              value={field.value}
              onChange={field.onChange}
              error={errors.destination?.message}
              placeholder="e.g. London or LHR"
            />
          )}
        />
      </div>

      <div className="grid-dates">
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={14} /> Departure Date
          </label>
          <Controller
            name="departureDate"
            control={control}
            render={({ field }) => (
              <input
                type="date"
                className="input-control"
                min={todayStr}
                value={field.value || ''}
                onChange={field.onChange}
                aria-invalid={!!errors.departureDate}
              />
            )}
          />
          {errors.departureDate && <span className="error-text">{errors.departureDate.message}</span>}
        </div>

        <div className="form-group" style={{ opacity: tripType === 'one_way' ? 0.5 : 1, pointerEvents: tripType === 'one_way' ? 'none' : 'auto' }}>
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Calendar size={14} /> Return Date
          </label>
          <Controller
            name="returnDate"
            control={control}
            render={({ field }) => (
              <input
                type="date"
                className="input-control"
                min={watch('departureDate') || todayStr}
                value={field.value || ''}
                onChange={(e) => field.onChange(e.target.value || null)}
                disabled={tripType === 'one_way'}
                aria-invalid={!!errors.returnDate}
              />
            )}
          />
          {errors.returnDate && <span className="error-text">{errors.returnDate.message}</span>}
        </div>
      </div>

      <div className="grid-configs">
        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Users size={14} /> Passengers
          </label>
          <div className="stepper-container">
            <button
              type="button"
              className="stepper-btn"
              onClick={() => handlePassengerChange(-1)}
              disabled={passengers <= 1}
            >
              -
            </button>
            <div className="stepper-value">{passengers}</div>
            <button
              type="button"
              className="stepper-btn"
              onClick={() => handlePassengerChange(1)}
              disabled={passengers >= 9}
            >
              +
            </button>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Briefcase size={14} /> Cabin Class
          </label>
          <Controller
            name="cabinClass"
            control={control}
            render={({ field }) => (
              <select
                className="input-control"
                value={field.value}
                onChange={field.onChange}
              >
                <option value="economy">Economy</option>
                <option value="premium_economy">Premium Economy</option>
                <option value="business">Business</option>
                <option value="first">First Class</option>
              </select>
            )}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
        <button
          type="submit"
          className="btn btn-primary"
          style={{ padding: '14px 40px', fontSize: '15px' }}
          disabled={isLoading}
        >
          {isLoading ? 'Searching...' : 'Explore Flights'}
        </button>
      </div>
    </form>
  );
};
export default TravelForm;
