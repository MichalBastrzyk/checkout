"use client";

import { useState } from "react";
import {
  Lock,
  CreditCard,
  Truck,
  Package,
  AlertCircle,
  MapPin,
  Search,
  Store,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  useElements,
  useStripe,
  CardElement,
  AddressElement,
} from "@stripe/react-stripe-js";

// Mock cart items
const cartItems = [
  {
    id: 1,
    title: "Premium Wireless Headphones",
    variant: "Black / Noise Cancelling",
    price: 299.0,
    quantity: 1,
    image: "/placeholder-product-1.jpg",
  },
  {
    id: 2,
    title: "Leather Phone Case",
    variant: "Brown / iPhone 15 Pro",
    price: 49.0,
    quantity: 2,
    image: "/placeholder-product-2.jpg",
  },
  {
    id: 3,
    title: "USB-C Fast Charging Cable",
    variant: "2m / White",
    price: 19.0,
    quantity: 1,
    image: "/placeholder-product-3.jpg",
  },
];

// Pickup points for InPost and Orlen Paczkomat
const pickupPoints = {
  inpost: [
    {
      id: "INP001",
      name: "Paczkomat INP001",
      address: "ul. Marszałkowska 142, Warszawa",
      hours: "24/7",
    },
    {
      id: "INP002",
      name: "Paczkomat INP002",
      address: "ul. Jana Pawła II 25, Warszawa",
      hours: "24/7",
    },
    {
      id: "INP003",
      name: "Paczkomat INP003",
      address: "al. Jerozolimskie 195, Warszawa",
      hours: "24/7",
    },
    {
      id: "INP004",
      name: "Paczkomat INP004",
      address: "ul. Nowy Świat 6/12, Warszawa",
      hours: "24/7",
    },
  ],
  orlen: [
    {
      id: "ORL001",
      name: "Punkt Orlen ORL001",
      address: "ul. Puławska 35, Warszawa",
      hours: "06:00 - 22:00",
    },
    {
      id: "ORL002",
      name: "Punkt Orlen ORL002",
      address: "al. Niepodległości 62, Warszawa",
      hours: "06:00 - 23:00",
    },
    {
      id: "ORL003",
      name: "Punkt Orlen ORL003",
      address: "ul. Grochowska 207, Warszawa",
      hours: "06:00 - 22:00",
    },
  ],
};

type ShippingType = "delivery" | "inpost" | "orlen";

export default function CheckoutPage() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [shippingType, setShippingType] = useState<ShippingType>("delivery");
  const [selectedInpostPoint, setSelectedInpostPoint] = useState("");
  const [selectedOrlenPoint, setSelectedOrlenPoint] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    email: "",
    firstName: "",
    lastName: "",
    phone: "",
    address: "",
    apartment: "",
    city: "",
    country: "Polska",
    state: "",
    zip: "",
  });

  const stripe = useStripe();
  const elements = useElements();

  const subtotal = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const shippingCost = shippingType === "delivery" ? 15.0 : 9.99;
  const tax = subtotal * 0.23; // 23% VAT in Poland
  const total = subtotal + shippingCost + tax;

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      // Create payment intent on your server
      const response = await fetch("/api/create-payment-intent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: Math.round(total * 100), // Convert to cents
          currency: "pln",
          payment_method_types: ["card"],
        }),
      });

      const { clientSecret } = await response.json();

      // Confirm payment with Stripe
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: `${window.location.origin}/success`,
          payment_method_data: {
            billing_details: {
              name: `${formData.firstName} ${formData.lastName}`,
              email: formData.email,
              phone: formData.phone,
              address: {
                line1: formData.address,
                line2: formData.apartment,
                city: formData.city,
                state: formData.state,
                postal_code: formData.zip,
                country: formData.country,
              },
            },
          },
        },
      });

      if (error) {
        console.error("Payment error:", error);
        alert(`Payment failed: ${error.message}`);
      } else {
        alert("Payment successful!");
      }
    } catch (error) {
      console.error("Error:", error);
      alert("An error occurred. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const filteredInpostPoints = pickupPoints.inpost.filter(
    (point) =>
      point.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      point.address.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const filteredOrlenPoints = pickupPoints.orlen.filter(
    (point) =>
      point.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      point.address.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-lg dark:bg-gray-950/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-black text-white dark:bg-white dark:text-black">
                <Package className="h-5 w-5" />
              </div>
              <span className="text-lg font-semibold">Store</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <Lock className="h-4 w-4" />
              <span>Secure checkout</span>
            </div>
          </div>
        </div>
      </header>

      {/* Progress Steps */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex items-center justify-center gap-2 sm:gap-4">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black text-sm font-medium">
              1
            </div>
            <span className="hidden sm:inline text-sm font-medium">
              Information
            </span>
          </div>
          <div className="h-px w-8 sm:w-16 bg-gray-300 dark:bg-gray-700" />
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-sm font-medium">
              2
            </div>
            <span className="hidden sm:inline text-sm text-gray-600 dark:text-gray-400">
              Shipping
            </span>
          </div>
          <div className="h-px w-8 sm:w-16 bg-gray-300 dark:bg-gray-700" />
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-sm font-medium">
              3
            </div>
            <span className="hidden sm:inline text-sm text-gray-600 dark:text-gray-400">
              Payment
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column - Forms */}
          <div className="lg:col-span-7 space-y-6">
            <form onSubmit={handleSubmit}>
              {/* Customer Information with Stripe Elements */}
              <Card className="border-2">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
                  <CardTitle className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-medium">
                      1
                    </span>
                    Customer information
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 space-y-6">
                  {/* Email and Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        placeholder="twoje@email.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        required
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone</Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        placeholder="+48 123 456 789"
                        value={formData.phone}
                        onChange={handleInputChange}
                        required
                        className="h-11"
                      />
                    </div>
                  </div>

                  {/* Stripe Address Element */}
                  <div className="space-y-2">
                    <Label>Address (Stripe Elements)</Label>
                    <div className="rounded-lg border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4">
                      <AddressElement
                        options={{
                          mode: "shipping",
                          fields: {
                            phone: "always",
                          },
                          validation: {
                            phone: {
                              required: "always",
                            },
                          },
                        }}
                      />
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      Powered by Stripe Elements - auto-fill enabled
                    </p>
                  </div>

                  {/* Manual Address Fields (fallback) */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="firstName">First name</Label>
                        <Input
                          id="firstName"
                          name="firstName"
                          placeholder="Jan"
                          value={formData.firstName}
                          onChange={handleInputChange}
                          required
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="lastName">Last name</Label>
                        <Input
                          id="lastName"
                          name="lastName"
                          placeholder="Kowalski"
                          value={formData.lastName}
                          onChange={handleInputChange}
                          required
                          className="h-11"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        name="address"
                        placeholder="ul. Marszałkowska 142"
                        value={formData.address}
                        onChange={handleInputChange}
                        className="h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="apartment">
                        Apartment, suite (optional)
                      </Label>
                      <Input
                        id="apartment"
                        name="apartment"
                        placeholder="m. 12"
                        value={formData.apartment}
                        onChange={handleInputChange}
                        className="h-11"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="city">City</Label>
                        <Input
                          id="city"
                          name="city"
                          placeholder="Warszawa"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="zip">ZIP code</Label>
                        <Input
                          id="zip"
                          name="zip"
                          placeholder="00-001"
                          value={formData.zip}
                          onChange={handleInputChange}
                          className="h-11"
                        />
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Shipping Method with Pickup Points */}
              <Card className="border-2">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
                  <CardTitle className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-medium">
                      2
                    </span>
                    Shipping method
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <RadioGroup
                    value={shippingType}
                    onValueChange={(v) => setShippingType(v as ShippingType)}
                  >
                    {/* Delivery Option */}
                    <div
                      className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all ${
                        shippingType === "delivery"
                          ? "border-black bg-gray-50 dark:border-white dark:bg-gray-900"
                          : "border-gray-200 dark:border-gray-800"
                      }`}
                    >
                      <RadioGroupItem
                        value="delivery"
                        id="delivery"
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label
                          htmlFor="delivery"
                          className="flex items-center justify-between cursor-pointer text-base font-medium"
                        >
                          <span className="flex items-center gap-2">
                            <Truck className="h-5 w-5" />
                            Delivery to address
                          </span>
                          <span className="font-semibold">15,00 zł</span>
                        </Label>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Delivery within 2-3 business days
                        </p>
                      </div>
                    </div>

                    {/* InPost Option */}
                    <div
                      className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all ${
                        shippingType === "inpost"
                          ? "border-black bg-gray-50 dark:border-white dark:bg-gray-900"
                          : "border-gray-200 dark:border-gray-800"
                      }`}
                    >
                      <RadioGroupItem
                        value="inpost"
                        id="inpost"
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label
                          htmlFor="inpost"
                          className="flex items-center justify-between cursor-pointer text-base font-medium"
                        >
                          <span className="flex items-center gap-2">
                            <Store className="h-5 w-5 text-yellow-600" />
                            InPost Paczkomat
                          </span>
                          <span className="font-semibold">9,99 zł</span>
                        </Label>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Pick up at selected Paczkomat (24/7)
                        </p>
                      </div>
                    </div>

                    {/* Orlen Option */}
                    <div
                      className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all ${
                        shippingType === "orlen"
                          ? "border-black bg-gray-50 dark:border-white dark:bg-gray-900"
                          : "border-gray-200 dark:border-gray-800"
                      }`}
                    >
                      <RadioGroupItem
                        value="orlen"
                        id="orlen"
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <Label
                          htmlFor="orlen"
                          className="flex items-center justify-between cursor-pointer text-base font-medium"
                        >
                          <span className="flex items-center gap-2">
                            <Store className="h-5 w-5 text-red-600" />
                            Orlen Paczkomat
                          </span>
                          <span className="font-semibold">9,99 zł</span>
                        </Label>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                          Pick up at selected Orlen station
                        </p>
                      </div>
                    </div>
                  </RadioGroup>

                  {/* Pickup Point Selection */}
                  {(shippingType === "inpost" || shippingType === "orlen") && (
                    <div className="mt-6 space-y-4">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <Input
                          placeholder="Search pickup point..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="h-11 pl-10"
                        />
                      </div>

                      <div className="max-h-80 overflow-y-auto space-y-2">
                        {shippingType === "inpost" &&
                          filteredInpostPoints.map((point) => (
                            <button
                              key={point.id}
                              type="button"
                              onClick={() => setSelectedInpostPoint(point.id)}
                              className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all text-left w-full ${
                                selectedInpostPoint === point.id
                                  ? "border-black bg-gray-50 dark:border-white dark:bg-gray-900"
                                  : "border-gray-200 dark:border-gray-800 hover:border-gray-400 dark:hover:border-gray-600"
                              }`}
                            >
                              <MapPin className="h-5 w-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-sm">
                                    {point.name}
                                  </h4>
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {point.hours}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {point.address}
                                </p>
                              </div>
                            </button>
                          ))}

                        {shippingType === "orlen" &&
                          filteredOrlenPoints.map((point) => (
                            <button
                              key={point.id}
                              type="button"
                              onClick={() => setSelectedOrlenPoint(point.id)}
                              className={`flex items-start gap-3 p-3 rounded-lg border-2 transition-all text-left w-full ${
                                selectedOrlenPoint === point.id
                                  ? "border-black bg-gray-50 dark:border-white dark:bg-gray-900"
                                  : "border-gray-200 dark:border-gray-800 hover:border-gray-400 dark:hover:border-gray-600"
                              }`}
                            >
                              <MapPin className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between">
                                  <h4 className="font-medium text-sm">
                                    {point.name}
                                  </h4>
                                  <Badge
                                    variant="secondary"
                                    className="text-xs"
                                  >
                                    {point.hours}
                                  </Badge>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                  {point.address}
                                </p>
                              </div>
                            </button>
                          ))}

                        {shippingType === "inpost" &&
                          filteredInpostPoints.length === 0 && (
                            <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                              No InPost points found matching your search
                            </div>
                          )}

                        {shippingType === "orlen" &&
                          filteredOrlenPoints.length === 0 && (
                            <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                              No Orlen points found matching your search
                            </div>
                          )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Payment with Stripe Elements */}
              <Card className="border-2">
                <CardHeader className="bg-gradient-to-r from-gray-50 to-white dark:from-gray-900 dark:to-gray-950">
                  <CardTitle className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-black text-white dark:bg-white dark:text-black text-xs font-medium">
                      3
                    </span>
                    Payment
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <Tabs defaultValue="card" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger
                        value="card"
                        className="flex items-center gap-2"
                      >
                        <CreditCard className="h-4 w-4" />
                        Card
                      </TabsTrigger>
                      <TabsTrigger value="paypal">PayPal</TabsTrigger>
                      <TabsTrigger value="apple">Apple Pay</TabsTrigger>
                    </TabsList>

                    <TabsContent value="card" className="space-y-4 mt-6">
                      {/* Stripe Card Element */}
                      <div className="space-y-2">
                        <Label>Card details</Label>
                        <div className="rounded-lg border-2 border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 p-4">
                          <CardElement
                            options={{
                              style: {
                                base: {
                                  fontSize: "16px",
                                  color: "#424770",
                                  "::placeholder": {
                                    color: "#aab7c4",
                                  },
                                },
                              },
                            }}
                          />
                        </div>
                      </div>

                      {/* Stripe Security Badge */}
                      <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 bg-gray-50 dark:bg-gray-900 p-3 rounded-lg">
                        <Lock className="h-4 w-4" />
                        <span>
                          Your payment is secured by Stripe. We never store your
                          card details.
                        </span>
                      </div>
                    </TabsContent>

                    <TabsContent value="paypal" className="mt-6">
                      <div className="text-center py-8">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          You will be redirected to PayPal to complete your
                          purchase.
                        </p>
                      </div>
                    </TabsContent>

                    <TabsContent value="apple" className="mt-6">
                      <div className="text-center py-8">
                        <p className="text-sm text-gray-500 dark:text-gray-400">
                          Complete your purchase with Apple Pay.
                        </p>
                      </div>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>

              {/* Billing Address Toggle */}
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="billing" className="border-2 rounded-lg">
                  <AccordionTrigger className="px-6 py-4 hover:no-underline">
                    Billing address same as shipping
                  </AccordionTrigger>
                  <AccordionContent className="px-6 pb-4">
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      Your billing address will be same as your shipping
                      address.
                    </p>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              {/* Submit Button */}
              <Button
                type="submit"
                size="lg"
                disabled={isProcessing || !stripe || !elements}
                className="w-full h-14 text-base font-semibold bg-black hover:bg-gray-800 text-white dark:bg-white dark:text-black dark:hover:bg-gray-200"
              >
                {isProcessing ? (
                  <>
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent dark:border-black dark:border-t-transparent" />
                    Processing...
                  </>
                ) : (
                  `Pay ${total.toFixed(2)} zł`
                )}
              </Button>

              {/* Terms */}
              <p className="text-xs text-center text-gray-500 dark:text-gray-400">
                By placing this order, you agree to our{" "}
                <button
                  type="button"
                  className="underline hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Terms of Service
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  className="underline hover:text-gray-700 dark:hover:text-gray-300"
                >
                  Privacy Policy
                </button>
                .
              </p>
            </form>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 space-y-4">
              <Card className="border-2">
                <CardHeader>
                  <CardTitle>Order summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Cart Items */}
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex gap-4">
                        <div className="h-20 w-20 flex-shrink-0 rounded-lg bg-gray-100 dark:bg-gray-800 overflow-hidden">
                          <div className="w-full h-full flex items-center justify-center text-gray-400">
                            <Package className="h-8 w-8" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-medium text-sm line-clamp-1">
                            {item.title}
                          </h4>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                            {item.variant}
                          </p>
                          <div className="flex items-center justify-between mt-2">
                            <Badge variant="secondary" className="text-xs">
                              Qty {item.quantity}
                            </Badge>
                            <span className="font-semibold text-sm">
                              {(item.price * item.quantity).toFixed(2)} zł
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <Separator />

                  {/* Discount Code */}
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Discount code"
                        className="flex-1 h-10"
                      />
                      <Button variant="outline" size="default" className="h-10">
                        Apply
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  {/* Totals */}
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Subtotal
                      </span>
                      <span className="font-medium">
                        {subtotal.toFixed(2)} zł
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Shipping
                      </span>
                      <span className="font-medium">
                        {shippingCost.toFixed(2)} zł
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">
                        Tax (23%)
                      </span>
                      <span className="font-medium">{tax.toFixed(2)} zł</span>
                    </div>
                    <Separator />
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>{total.toFixed(2)} zł</span>
                    </div>
                  </div>

                  {/* Savings Alert */}
                  <div className="flex items-start gap-2 bg-green-50 dark:bg-green-950/30 p-3 rounded-lg">
                    <AlertCircle className="h-4 w-4 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                    <p className="text-xs text-green-700 dark:text-green-400">
                      You're saving 12,00 zł on this order!
                    </p>
                  </div>

                  {/* Trust Badges */}
                  <div className="flex items-center justify-center gap-4 pt-4">
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Lock className="h-3 w-3" />
                      <span>SSL Secure</span>
                    </div>
                    <div className="h-3 w-px bg-gray-300 dark:bg-gray-700" />
                    <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                      <Truck className="h-3 w-3" />
                      <span>Free Returns</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Help Card */}
              <Card className="border-2 bg-blue-50 dark:bg-blue-950/30">
                <CardContent className="p-4">
                  <div className="flex gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900">
                      <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                      <h4 className="font-medium text-sm">Need help?</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        Contact our support team at{" "}
                        <button
                          type="button"
                          className="text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          support@store.com
                        </button>
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white dark:bg-gray-950">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500 dark:text-gray-400">
            <p>&copy; 2024 Store. All rights reserved.</p>
            <div className="flex gap-6">
              <button
                type="button"
                className="hover:text-gray-700 dark:hover:text-gray-300"
              >
                Privacy
              </button>
              <button
                type="button"
                className="hover:text-gray-700 dark:hover:text-gray-300"
              >
                Terms
              </button>
              <button
                type="button"
                className="hover:text-gray-700 dark:hover:text-gray-300"
              >
                Refund Policy
              </button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
