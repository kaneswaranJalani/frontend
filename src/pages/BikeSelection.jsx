import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  FiArrowLeft, FiClock, FiCreditCard, FiShoppingCart,
  FiPlus, FiMinus, FiMapPin, FiCalendar, FiAlertCircle
} from "react-icons/fi";

const colorOptions = [
  { value: "red", label: "Red", class: "bg-red-100 border-red-500 text-red-800" },
  { value: "blue", label: "Blue", class: "bg-blue-100 border-blue-500 text-blue-800" },
  { value: "black", label: "Black", class: "bg-gray-100 border-gray-500 text-gray-800" },
  { value: "green", label: "Green", class: "bg-green-100 border-green-500 text-green-800" }
];

const jaffnaAreas = [
  "Nallur", "Jaffna Town", "Chundikuli", "Kokuvil", "Thirunelveli",
  "Ariyalai", "Manipay", "Chavakachcheri", "Point Pedro", "Karainagar",
  "Tellippalai", "Uduvil", "Sandilipay", "Kopay", "Atchuveli"
];

const BikeSelection = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const selectedBike = location.state?.selectedBike;

  const [selectedColor, setSelectedColor] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedStartTime, setSelectedStartTime] = useState("");
  const [selectedEndTime, setSelectedEndTime] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [isAddedToCart, setIsAddedToCart] = useState(false);
  const [showCartModal, setShowCartModal] = useState(false);
  const [dateError, setDateError] = useState("");

  // Set default time and date on component mount
  useEffect(() => {
    const now = new Date();
    const currentDate = now.toISOString().split('T')[0];
    
    const formatTime = (date) => {
      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    };

    setSelectedDate(currentDate);
    setSelectedStartTime(formatTime(now));
    
    // Set default end time to 1 hour later
    const endTime = new Date(now.getTime() + 60 * 60 * 1000);
    setSelectedEndTime(formatTime(endTime));
  }, []);

  if (!selectedBike) {
    return <div className="p-4 text-red-500">No bike selected. Please go back and select a bike.</div>;
  }

  const calculateTotalPrice = () => {
    try {
      const start = new Date(`${selectedDate}T${selectedStartTime}:00`);
      const end = new Date(`${selectedDate}T${selectedEndTime}:00`);
      
      if (isNaN(start.getTime())) throw new Error("Invalid start time");
      if (isNaN(end.getTime())) throw new Error("Invalid end time");
      
      if (end < start) {
        end.setDate(end.getDate() + 1);
      }
      
      const diffInHours = (end - start) / (1000 * 60 * 60);
      const total = selectedBike.price * diffInHours * quantity;
      return Math.max(0, total); // Ensure non-negative
    } catch (error) {
      console.error("Price calculation error:", error);
      return 0;
    }
  };

  const validateDateTime = () => {
    try {
      const now = new Date();
      const start = new Date(`${selectedDate}T${selectedStartTime}:00`);
      const end = new Date(`${selectedDate}T${selectedEndTime}:00`);
      
      if (isNaN(start.getTime()) || !selectedStartTime) {
        setDateError("Please select a valid start time");
        return false;
      }
      
      if (isNaN(end.getTime()) || !selectedEndTime) {
        setDateError("Please select a valid end time");
        return false;
      }
      
      if (start < now) {
        setDateError("Start time cannot be in the past");
        return false;
      }
      
      if (end <= start) {
        setDateError("Return time must be after start time");
        return false;
      }
      
      setDateError("");
      return true;
    } catch (error) {
      setDateError("Invalid date/time selection");
      return false;
    }
  };

  const handleDateChange = (e) => {
    setSelectedDate(e.target.value);
    validateDateTime();
  };

  const handleTimeChange = (e, type) => {
    const value = e.target.value;
    if (type === 'start') {
      setSelectedStartTime(value);
    } else {
      setSelectedEndTime(value);
    }
    validateDateTime();
  };

  const saveToStorage = (type) => {
    const user = JSON.parse(localStorage.getItem('user')) || {};
    // console.log("User data:", user.email);
    const userEmail = user.email || 'guest';
    const storageKey = type === 'cart' ? 'bikeRentalCart' : 'bikeRentals';
    
    const rentalItem = {
      bike: selectedBike,
      color: selectedColor,
      quantity,
      pickupLocation: selectedLocation,
      startDate: selectedDate,
      startTime: selectedStartTime,
      endTime: selectedEndTime,
      totalPrice: calculateTotalPrice(),
      userEmail,
      timestamp: new Date().toISOString(),
      status: type === 'rental' ? 'pending' : 'in_cart'
    };

    const existingItems = JSON.parse(localStorage.getItem(storageKey)) || [];
    localStorage.setItem(storageKey, JSON.stringify([...existingItems, rentalItem]));
    
    return rentalItem;
  };

  const handlePayment = () => {
    if (!validateDateTime() || !selectedColor || !selectedLocation) {
      return;
    }
    
    const rentalItem = saveToStorage('rental');
    
    navigate("/payment", {
      state: {
        rentalItem,
        rentalId: rentalItem.timestamp
      }
    });
  };

  const handleAddToCart = () => {
    if (!validateDateTime() || !selectedColor || !selectedLocation) {
      return;
    }
    
    saveToStorage('cart');
    setIsAddedToCart(true);
    setShowCartModal(true);
    setTimeout(() => setIsAddedToCart(false), 2000);
  };

  const navigateToCart = () => {
    const userEmail = localStorage.getItem('userEmail') || 'guest';
    const cartItems = JSON.parse(localStorage.getItem('bikeRentalCart')) || [];
    const userCartItems = cartItems.filter(item => item.userEmail === userEmail);
    
    navigate("/CartPage", { state: { cartItems: userCartItems } });
  };

  const increaseQuantity = () => setQuantity(q => q + 1);
  const decreaseQuantity = () => quantity > 1 && setQuantity(q => q - 1);

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-xl overflow-hidden mt-8 border border-gray-100">
      {showCartModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full mx-4">
            <h3 className="text-xl font-bold text-[#67103d] mb-4">Item Added to Cart!</h3>
            <div className="flex items-center gap-4 mb-6">
              <img 
                src={selectedBike.image} 
                alt={selectedBike.name} 
                className="w-20 h-20 object-contain rounded-lg"
              />
              <div>
                <p className="font-medium">{selectedBike.name}</p>
                <p className="text-sm text-gray-600">Color: {selectedColor || 'Not selected'}</p>
                <p className="text-sm text-gray-600">
                  Time: {selectedStartTime} - {selectedEndTime}
                </p>
                <p className="text-sm text-gray-600">Quantity: {quantity}</p>
                <p className="font-bold text-[#67103d]">Rs. {calculateTotalPrice().toFixed(2)}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <button 
                onClick={() => setShowCartModal(false)} 
                className="flex-1 py-2 rounded-lg border-2 border-[#67103d] text-[#67103d] hover:bg-gray-50"
              >
                Continue Shopping
              </button>
              <button 
                onClick={navigateToCart} 
                className="flex-1 py-2 rounded-lg bg-[#67103d] text-white hover:bg-[#500c2e]"
              >
                View Cart
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="md:flex">
        <div className="md:w-1/2 relative">
          <div className="h-full p-4">
            <img 
              src={selectedBike.image} 
              alt={selectedBike.name} 
              className="w-full h-full object-contain max-h-[400px]"
            />
          </div>
          {selectedBike.isTrending && (
            <div className="absolute top-4 left-4 bg-gradient-to-r from-pink-500 to-[#67103d] text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
              TRENDING
            </div>
          )}
        </div>

        <div className="p-6 md:w-1/2">
          <button 
            onClick={() => navigate(-1)} 
            className="flex items-center gap-2 mb-4 text-[#67103d] hover:text-[#500c2e]"
          >
            <FiArrowLeft /> Back to Bikes
          </button>

          <h1 className="text-3xl font-bold text-[#67103d]">{selectedBike.name}</h1>
          <p className="text-gray-600 mt-1">{selectedBike.category}</p>

          <div className="mt-6">
            <label className="block mb-2 text-sm font-medium">Select Color</label>
            <div className="flex gap-3 flex-wrap">
              {colorOptions.map(color => (
                <button
                  key={color.value}
                  onClick={() => setSelectedColor(color.value)}
                  className={`px-4 py-2 rounded-md border-2 transition-colors ${
                    selectedColor === color.value ? color.class : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {color.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium mb-2">Quantity</label>
            <div className="flex items-center gap-4">
              <button 
                onClick={decreaseQuantity} 
                disabled={quantity <= 1} 
                className="p-2 border-2 rounded-full text-[#67103d] border-[#67103d] disabled:opacity-50"
              >
                <FiMinus />
              </button>
              <span className="text-lg font-medium w-8 text-center">{quantity}</span>
              <button 
                onClick={increaseQuantity} 
                className="p-2 border-2 rounded-full text-[#67103d] border-[#67103d]"
              >
                <FiPlus />
              </button>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <FiMapPin /> Pickup Location
            </label>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full border rounded-lg p-2"
              required
            >
              <option value="">Select a location</option>
              {jaffnaAreas.map(area => (
                <option key={area} value={area}>{area}</option>
              ))}
            </select>
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <FiCalendar /> Start Date
            </label>
            <input
              type="date"
              value={selectedDate}
              onChange={handleDateChange}
              min={new Date().toISOString().split('T')[0]}
              className="w-full border rounded-lg p-2"
              required
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <FiClock /> Start Time
            </label>
            <input
              type="time"
              value={selectedStartTime}
              onChange={(e) => handleTimeChange(e, 'start')}
              className="w-full border rounded-lg p-2"
              required
            />
          </div>

          <div className="mt-4">
            <label className="block text-sm font-medium mb-2 flex items-center gap-2">
              <FiClock /> Return Time
            </label>
            <input
              type="time"
              value={selectedEndTime}
              onChange={(e) => handleTimeChange(e, 'end')}
              className="w-full border rounded-lg p-2"
              required
            />
          </div>

          {dateError && (
            <div className="mt-2 text-red-500 text-sm flex items-center gap-1">
              <FiAlertCircle /> {dateError}
            </div>
          )}

          <div className="mt-6 p-4 bg-gray-50 border rounded-lg">
            <div className="flex justify-between mb-2">
              <span>Price per hour:</span>
              <span>Rs. {selectedBike.price.toFixed(2)}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Rental Period:</span>
              <span>{selectedStartTime} - {selectedEndTime}</span>
            </div>
            <div className="flex justify-between mb-2">
              <span>Quantity:</span>
              <span>{quantity}</span>
            </div>
            <div className="flex justify-between font-bold text-xl mt-2 border-t pt-2">
              <span>Total:</span>
              <span className="text-[#67103d]">Rs. {calculateTotalPrice().toFixed(2)}</span>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={!selectedColor || !selectedLocation || dateError}
              className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                selectedColor && selectedLocation && !dateError
                  ? "bg-white text-[#67103d] border-2 border-[#67103d] hover:bg-[#67103d] hover:text-white"
                  : "bg-gray-100 text-gray-400 border border-gray-200 cursor-not-allowed"
              }`}
            >
              <FiShoppingCart />
              {isAddedToCart ? "Added to Cart!" : "Add to Cart"}
            </button>
            <button
              onClick={handlePayment}
              disabled={!selectedColor || !selectedLocation || dateError}
              className={`flex-1 py-3 rounded-lg flex items-center justify-center gap-2 transition-colors ${
                selectedColor && selectedLocation && !dateError
                  ? "bg-gradient-to-r from-[#67103d] to-[#8a1550] text-white hover:from-[#500c2e] hover:to-[#67103d]"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              <FiCreditCard /> Rent Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BikeSelection;