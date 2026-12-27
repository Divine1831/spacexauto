import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getDb, isMissingTableError } from "@/db";
import { verifyAdminSession, adminCookieName } from "@/lib/auth";
export const dynamic="force-dynamic";
async function authorized(){const jar=await cookies();return verifyAdminSession(jar.get(adminCookieName())?.value);}
function normalize(b: Record<string, unknown>) {
  const rawTitle = String(b.title || "").trim().slice(0, 180);
  const title = rawTitle || "New property listing";
  const rawSlug = String(b.slug || `${title}-${Date.now()}`).toLowerCase().trim().replace(/[^a-z0-9-]+/g, "-").replace(/^-|-$/g, "").slice(0, 110);
  const slug = rawSlug || `property-${Date.now()}`;
  const location = String(b.location || "Location available on request").trim().slice(0, 180);
  const propertyType = String(b.property_type || "Property").trim().slice(0, 80);
  const price = b.price === null || b.price === "" || b.price === undefined ? null : Number(b.price);
  if (price !== null && (!Number.isFinite(price) || price < 0)) throw new Error("Price must be a valid non-negative number.");
  const images = Array.isArray(b.images)
    ? b.images.map(String).filter((x) => /^https:\/\//i.test(x)).slice(0, 20)
    : String(b.images || "").split("\n").map((x) => x.trim()).filter((x) => /^https:\/\//i.test(x)).slice(0, 20);
  return {
    slug, title, property_type: propertyType,
    listing_type: String(b.listing_type || "sale"), price,
    currency: ["USD", "GBP", "EUR"].includes(String(b.currency)) ? String(b.currency) : "USD",
    location,
    bedrooms: b.bedrooms === "" || b.bedrooms == null ? null : Number(b.bedrooms),
    bathrooms: b.bathrooms === "" || b.bathrooms == null ? null : Number(b.bathrooms),
    parking_spaces: b.parking_spaces === "" || b.parking_spaces == null ? null : Number(b.parking_spaces),
    floor_area: String(b.floor_area || "").slice(0, 80) || null,
    land_area: String(b.land_area || "").slice(0, 80) || null,
    description: String(b.description || "").slice(0, 5000),
    amenities: Array.isArray(b.amenities) ? b.amenities.map(String).slice(0, 40) : String(b.amenities || "").split(",").map((x) => x.trim()).filter(Boolean).slice(0, 40),
    images, availability: String(b.availability || "available"),
    published: Boolean(b.published), featured: Boolean(b.featured),
  };
}
export async function GET(){if(!await authorized())return NextResponse.json({error:"Unauthorized"},{status:401});const db=getDb();if(!db)return NextResponse.json({error:"Database unavailable"},{status:503});const {data,error}=await db.from("properties").select("*").order("created_at",{ascending:false}).limit(300);if(error){if(isMissingTableError(error))return NextResponse.json({error:"Apply the Estates migration first."},{status:503});return NextResponse.json({error:"Unable to load properties"},{status:500});}return NextResponse.json({properties:data??[]});}
export async function POST(req:NextRequest){if(!await authorized())return NextResponse.json({error:"Unauthorized"},{status:401});const db=getDb();if(!db)return NextResponse.json({error:"Database unavailable"},{status:503});try{const row=normalize(await req.json());const {data,error}=await db.from("properties").insert(row).select("id,slug").single();if(error)throw error;return NextResponse.json({ok:true,property:data},{status:201});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to create property"},{status:400});}}
export async function PUT(req:NextRequest){if(!await authorized())return NextResponse.json({error:"Unauthorized"},{status:401});const db=getDb();if(!db)return NextResponse.json({error:"Database unavailable"},{status:503});try{const body=await req.json();const id=Number(body.id);if(!Number.isInteger(id)||id<=0)return NextResponse.json({error:"Valid property ID required"},{status:400});const row=normalize(body);const {data,error}=await db.from("properties").update({...row,updated_at:new Date().toISOString()}).eq("id",id).select("id,slug").maybeSingle();if(error)throw error;if(!data)return NextResponse.json({error:"Property not found"},{status:404});return NextResponse.json({ok:true,property:data});}catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Unable to update property"},{status:400});}}
export async function DELETE(req:NextRequest){if(!await authorized())return NextResponse.json({error:"Unauthorized"},{status:401});const db=getDb();if(!db)return NextResponse.json({error:"Database unavailable"},{status:503});const id=Number(req.nextUrl.searchParams.get("id"));if(!Number.isInteger(id)||id<=0)return NextResponse.json({error:"Valid property ID required"},{status:400});const {error}=await db.from("properties").delete().eq("id",id);if(error)return NextResponse.json({error:"Unable to delete property. Check for related inspection requests."},{status:409});return NextResponse.json({ok:true});}
