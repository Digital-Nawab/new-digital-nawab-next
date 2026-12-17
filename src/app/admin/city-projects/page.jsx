'use client';

import React, { useState, useEffect, useRef } from "react";
import { X, Plus, Pencil, Trash2, MapPin, ImagePlus } from "lucide-react";
import { useAdminAuth } from "@/components/admin/AdminAuthContext";

export default function CityProjectsPage() {
  const { can } = useAdminAuth();
  const canView = can("city_projects.view");
  const canCreate = can("city_projects.create");
  const canEdit = can("city_projects.edit");
  const canDelete = can("city_projects.delete");
  const [projects, setProjects] = useState([]);
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [alert, setAlert] = useState(null);
  const fileInputRef = useRef(null);

  const [formData, setFormData] = useState({
    city_id: "",
    tag: "",
    heading: "",
    sub_heading: "",
    image: null,
    button_text: "View Project",
    button_url: "",
    color: "#ec4899",
    sort_order: 0,
  });

  const fetchData = async () => {
    if (!canView) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [pRes, cRes] = await Promise.all([
        fetch("/api/admin/city-projects"),
        fetch("/api/admin/cities"),
      ]);
      const pJson = await pRes.json();
      const cJson = await cRes.json();

      if (pJson.data) setProjects(pJson.data);
      if (cJson.data) setCities(cJson.data);
    } catch (err) {
      console.error("Failed to load city projects", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [canView]);

  const showAlert = (message, type = "success") => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), 4000);
  };

  const resolveImg = (src) => {
    if (!src) return "";
    if (src.startsWith("http://") || src.startsWith("https://") || src.startsWith("/")) return src;
    return `/${src}`;
  };

  const openAddForm = () => {
    if (!canCreate) return;
    setFormData({
      city_id: "",
      tag: "",
      heading: "",
      sub_heading: "",
      image: null,
      button_text: "View Project",
      button_url: "",
      color: "#ec4899",
      sort_order: 0,
    });
    setEditId(null);
    setPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowForm(true);
  };

  const startEditing = (item) => {
    if (!canEdit) return;
    setEditId(item.id);
    setFormData({
      city_id: item.city_id || "",
      tag: item.tag || "",
      heading: item.heading || "",
      sub_heading: item.sub_heading || "",
      image: null,
      button_text: item.button_text || "View Project",
      button_url: item.button_url || "",
      color: item.color || "#ec4899",
      sort_order: item.sort_order || 0,
    });
    setPreview(resolveImg(item.image));
    if (fileInputRef.current) fileInputRef.current.value = "";
    setShowForm(true);
    document.getElementById("city-project-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const closeForm = () => {
    setShowForm(false);
    setEditId(null);
    setPreview(null);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormData((prev) => ({ ...prev, image: file }));
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setProcessing(true);

    try {
      const dataPayload = new FormData();
      dataPayload.append("city_id", formData.city_id);
      dataPayload.append("tag", formData.tag);
      dataPayload.append("heading", formData.heading);
      dataPayload.append("sub_heading", formData.sub_heading);
      dataPayload.append("button_text", formData.button_text);
      dataPayload.append("button_url", formData.button_url);
      dataPayload.append("color", formData.color);
      dataPayload.append("sort_order", formData.sort_order);

      if (formData.image instanceof File) {
        dataPayload.append("image", formData.image);
      }

      let url = "/api/admin/city-projects";
      let method = "POST";
      if (editId) {
        url = `/api/admin/city-projects/${editId}`;
      }

      const res = await fetch(url, {
        method,
        body: dataPayload,
      });

      if (!res.ok) throw new Error("Failed to save project");

      showAlert(editId ? "Project updated successfully!" : "Project created successfully!");
      closeForm();
      fetchData();
    } catch (err) {
      showAlert(err.message || "Error saving project", "error");
    } finally {
      setProcessing(false);
    }
  };

  const destroyItem = async (id) => {
    if (!canDelete) return;
    if (!confirm("Are you sure you want to delete this Project?")) return;
    try {
      const res = await fetch(`/api/admin/city-projects/${id}`, { method: "DELETE" });
      if (res.ok) {
        showAlert("Project deleted successfully!");
        fetchData();
      }
    } catch (e) {
      showAlert("Failed to delete", "error");
    }
  };

  const grouped = projects.reduce((acc, p) => {
    const city = cities.find((c) => c.id === p.city_id);
    const key = city?.name || `City #${p.city_id}` || "Other";
    if (!acc[key]) acc[key] = [];
    acc[key].push(p);
    return acc;
  }, {});

  return (
    <div className="container mx-auto p-6 min-h-screen">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Projects We Developed In Past</h1>
          <p className="text-sm text-gray-500 mt-1">Showcase delivered client projects categorized by city</p>
        </div>
        {canCreate && !showForm && (
          <button
            onClick={openAddForm}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" /> Add Project
          </button>
        )}
      </div>

      {alert && (
        <div
          className={`mb-6 p-4 rounded-xl border flex justify-between items-center ${
            alert.type === "error"
              ? "bg-red-50 border-red-200 text-red-800"
              : "bg-green-50 border-green-200 text-green-800"
          }`}
        >
          <span className="text-sm font-medium">{alert.message}</span>
          <button onClick={() => setAlert(null)} className="text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {showForm && (
        <div id="city-project-form" className="mb-8 border-2 border-gray-200 rounded-xl bg-white shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gray-50/50">
            <h2 className="text-xl font-bold text-gray-900">
              {editId ? "Edit Project" : "Create New Project"}
            </h2>
            <button
              onClick={closeForm}
              className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="city_id" className="block text-sm font-medium text-gray-700 mb-1">
                  City *
                </label>
                <select
                  id="city_id"
                  value={formData.city_id}
                  onChange={(e) => setFormData((prev) => ({ ...prev, city_id: e.target.value }))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Select a city</option>
                  {cities.map((city) => (
                    <option key={city.id} value={city.id}>
                      {city.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="tag" className="block text-sm font-medium text-gray-700 mb-1">
                  Tag (optional badge on card, e.g. Fabrication)
                </label>
                <input
                  id="tag"
                  value={formData.tag}
                  onChange={(e) => setFormData((prev) => ({ ...prev, tag: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Fabrication"
                />
              </div>

              <div>
                <label htmlFor="heading" className="block text-sm font-medium text-gray-700 mb-1">
                  Project Title *
                </label>
                <input
                  id="heading"
                  value={formData.heading}
                  onChange={(e) => setFormData((prev) => ({ ...prev, heading: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="e.g. Taj Heritage Hotels"
                  required
                />
              </div>

              <div>
                <label htmlFor="sub_heading" className="block text-sm font-medium text-gray-700 mb-1">
                  Description
                </label>
                <textarea
                  id="sub_heading"
                  value={formData.sub_heading}
                  onChange={(e) => setFormData((prev) => ({ ...prev, sub_heading: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={3}
                  placeholder="A booking-focused hotel website built to convert local traffic into direct reservations..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Project Image {editId && "(leave empty to keep current image)"}
                </label>
                <div className="mt-1 flex items-start gap-3">
                  <label
                    htmlFor="project_image"
                    className="flex items-center justify-center w-32 h-24 rounded-md border-2 border-dashed border-gray-300 bg-gray-50 cursor-pointer overflow-hidden shrink-0 hover:bg-gray-100 transition-colors"
                  >
                    {preview ? (
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <ImagePlus className="w-6 h-6 text-gray-400" />
                    )}
                  </label>
                  <input
                    ref={fileInputRef}
                    id="project_image"
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    JPG, PNG or WEBP. Max 2MB. Click on the box to select or replace photo.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="button_text" className="block text-sm font-medium text-gray-700 mb-1">
                    Button Text
                  </label>
                  <input
                    id="button_text"
                    value={formData.button_text}
                    onChange={(e) => setFormData((prev) => ({ ...prev, button_text: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="View Project"
                  />
                </div>
                <div>
                  <label htmlFor="color" className="block text-sm font-medium text-gray-700 mb-1">
                    Button Color
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      id="color"
                      type="color"
                      value={formData.color}
                      onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                      className="h-10 w-14 rounded-md border border-gray-300 cursor-pointer bg-white p-1"
                    />
                    <input
                      value={formData.color}
                      onChange={(e) => setFormData((prev) => ({ ...prev, color: e.target.value }))}
                      placeholder="#ec4899"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="button_url" className="block text-sm font-medium text-gray-700 mb-1">
                  Button URL
                </label>
                <input
                  id="button_url"
                  value={formData.button_url}
                  onChange={(e) => setFormData((prev) => ({ ...prev, button_url: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="https://example.com/project"
                />
              </div>

              <div>
                <label htmlFor="sort_order" className="block text-sm font-medium text-gray-700 mb-1">
                  Sort Order (lower shows first)
                </label>
                <input
                  id="sort_order"
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData((prev) => ({ ...prev, sort_order: parseInt(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  min={0}
                />
              </div>

              <div className="flex justify-end space-x-2 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={closeForm}
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={processing}
                  className="px-5 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {processing ? "Saving..." : editId ? "Update" : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {Object.keys(grouped).length === 0 && !showForm && (
        <div className="text-center py-16 border border-dashed border-gray-200 rounded-xl bg-white">
          <p className="text-gray-500 mb-4">No projects yet.</p>
          {canCreate && (
            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
            >
              <Plus className="w-4 h-4" /> Add your first Project
            </button>
          )}
        </div>
      )}

      {Object.entries(grouped).map(([city, items]) => (
        <div key={city} className="mb-8">
          <div className="flex items-center gap-1.5 text-sm font-semibold text-gray-700 mb-3">
            <MapPin className="w-4 h-4 text-blue-600" />
            <span>{city}</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((p) => (
              <div
                key={p.id}
                className="overflow-hidden border border-gray-200 rounded-xl bg-white shadow-xs hover:shadow-md transition-shadow"
              >
                <div className="relative h-44 bg-gray-100">
                  <img
                    src={resolveImg(p.image)}
                    alt={p.heading}
                    className="w-full h-full object-cover"
                  />
                  {p.tag && (
                    <span className="absolute top-2 left-2 text-[10px] font-semibold uppercase tracking-wider bg-black/70 text-white px-2 py-0.5 rounded backdrop-blur-xs">
                      {p.tag}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <div className="flex justify-between items-start gap-2 mb-1">
                    <p className="font-semibold text-gray-900">{p.heading}</p>
                    {(canEdit || canDelete) && (
                      <div className="flex gap-1 shrink-0">
                        {canEdit && (
                          <button
                            onClick={() => startEditing(p)}
                            className="p-1 border border-gray-200 hover:bg-blue-50 text-blue-600 rounded transition-colors"
                            title="Edit"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => destroyItem(p.id)}
                            className="p-1 border border-gray-200 hover:bg-red-50 text-red-500 rounded transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mb-3 line-clamp-2">
                    {p.sub_heading}
                  </p>
                  {p.button_url ? (
                    <a
                      href={p.button_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block text-xs font-semibold text-white px-3 py-1.5 rounded-full"
                      style={{ background: p.color || "#ec4899" }}
                    >
                      {p.button_text}
                    </a>
                  ) : (
                    <span
                      className="inline-block text-xs font-semibold text-white px-3 py-1.5 rounded-full"
                      style={{ background: p.color || "#ec4899" }}
                    >
                      {p.button_text}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
